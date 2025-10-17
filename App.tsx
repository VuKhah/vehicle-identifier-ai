
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ScreenRegionCapture } from './components/ScreenRegionCapture';
import { LiveTabRecognizer } from './components/LiveTabRecognizer';
import { VehicleInfoCard } from './components/VehicleInfoCard';
// Removed BatchProcessor import
import { identifyVehicleFromImage } from './services/geminiService';
// Removed file export services
// Excel/Drive export removed
import type { VehicleInfo } from './types';
import { fileToBase64, clipboardToFile } from './utils/fileUtils';

const App: React.FC = () => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [vehicleInfo, setVehicleInfo] = useState<VehicleInfo | null>(null);
  // Đã bỏ tính năng tìm ảnh liên quan
  const [history, setHistory] = useState<Array<{ id: number; timestamp: number; imageUrl: string; info: VehicleInfo }>>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [liveBusy, setLiveBusy] = useState<boolean>(false);
  const [autoContinue, setAutoContinue] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [needsFocus, setNeedsFocus] = useState<boolean>(false);
  // Removed file export states

  const [infoError, setInfoError] = useState<string | null>(null);
  // Đã bỏ lỗi liên quan đến tìm ảnh

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setRetryCount(0);
      setIsRetrying(false);
      console.log('🌐 Mạng đã kết nối lại');
    };

    const handleOffline = () => {
      setIsOnline(false);
      console.log('📡 Mạng đã mất kết nối');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fullscreen and focus management
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    const handleVisibilityChange = () => {
      if (document.hidden && autoContinue) {
        setNeedsFocus(true);
        // Thông báo user focus tab
        if (Notification.permission === 'granted') {
          new Notification('Vehicle Identifier', {
            body: 'Tab cần focus để nhận diện liên tục!',
            icon: '/favicon.ico'
          });
        }
      } else {
        setNeedsFocus(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoContinue]);

  // Auto-retry mechanism
  const retryWithBackoff = useCallback(async (fn: () => Promise<any>, maxRetries = 5) => {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        if (!navigator.onLine) {
          throw new Error('Không có kết nối mạng');
        }
        return await fn();
      } catch (error) {
        console.log(`Thử lại lần ${attempt + 1}/${maxRetries}`);
        setIsRetrying(true);
        setRetryCount(attempt + 1);

        if (attempt === maxRetries - 1) {
          throw error;
        }

        // Exponential backoff: 2s, 4s, 8s, 16s, 32s
        const delay = Math.min(2000 * Math.pow(2, attempt), 30000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }, []);

  const handleImageSelect = useCallback(async (file: File) => {
    // Clear previous state, but keep the old image URL for revocation
    const oldImageUrl = imageUrl;
    const newUrl = URL.createObjectURL(file);
    setImageUrl(newUrl);
    setVehicleInfo(null);
    setInfoError(null);
    setIsLoading(true);

    if (oldImageUrl) {
      URL.revokeObjectURL(oldImageUrl);
    }

    let recognizedInfo: VehicleInfo | null = null;
    try {
      // Step 1: Identify Vehicle with auto-retry
      setLoadingStep('Đang phân tích đặc điểm...');
      const base64Image = await fileToBase64(file);
      const mimeType = file.type;

      const info = await retryWithBackoff(async () => {
        return await identifyVehicleFromImage(base64Image, mimeType);
      });

      setVehicleInfo(info);
      recognizedInfo = info;

      // Bỏ bước tạo/tìm ảnh; chỉ lưu kết quả nhận diện

    } catch (err) {
      console.error('Vehicle identification error:', err);

      // Xử lý lỗi chi tiết hơn
      let errorMessage = 'Không thể phân tích hình ảnh.';

      if (err instanceof Error) {
        if (err.message.includes('API key') || err.message.includes('authentication')) {
          errorMessage = 'Lỗi API key. Vui lòng kiểm tra VITE_GEMINI_API_KEY trong file .env';
        } else if (err.message.includes('rate limit') || err.message.includes('quota')) {
          errorMessage = 'Đã vượt quá giới hạn API. Vui lòng thử lại sau ít phút.';
        } else if (err.message.includes('network') || err.message.includes('fetch') || err.message.includes('Không có kết nối mạng')) {
          errorMessage = 'Lỗi kết nối mạng. App sẽ tự động thử lại khi có mạng.';
        } else if (err.message.includes('image') || err.message.includes('format')) {
          errorMessage = 'Định dạng ảnh không được hỗ trợ. Vui lòng thử ảnh khác.';
        } else {
          errorMessage = `Lỗi: ${err.message}`;
        }
      }

      setInfoError(errorMessage);
    } finally {
      // Chỉ ghi lịch sử khi có kết quả nhận diện hợp lệ
      if (recognizedInfo) {
        setHistory(prev => {
          const entry = { id: Date.now(), timestamp: Date.now(), imageUrl: newUrl, info: recognizedInfo as VehicleInfo };
          const combined = [entry, ...prev];
          const next = combined.slice(0, 5);
          if (combined.length > 5) {
            const overflow = combined.slice(5);
            overflow.forEach(item => URL.revokeObjectURL(item.imageUrl));
          }
          // Removed auto-save functionality
          return next;
        });
      }
      setIsLoading(false);
      setLoadingStep('');
      setIsRetrying(false);
      setRetryCount(0);
    }
  }, [imageUrl, retryWithBackoff]);

  // Fullscreen toggle
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  // Request notification permission
  const requestNotificationPermission = async () => {
    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const handleClear = () => {
    if (imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }
    setImageUrl(null);
    setVehicleInfo(null);
    setInfoError(null);
    setIsLoading(false);
    setLoadingStep('');
  };

  useEffect(() => {
    // Cleanup object URL on component unmount
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  const vehicleName = vehicleInfo ? `${vehicleInfo.make || ''} ${vehicleInfo.model || ''}`.trim() : null;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 dark:bg-gray-900 dark:text-gray-200 font-sans transition-colors duration-300">
      <Header />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

            {/* Left Column */}
            <div className="flex flex-col space-y-8">
              <section aria-labelledby="upload-title">
                <h2 id="upload-title" className="text-2xl font-bold text-gray-800 dark:text-white mb-4">1. Tải lên hình ảnh xe</h2>
                <ImageUploader
                  onImageSelect={handleImageSelect}
                  imageUrl={imageUrl}
                  onClear={handleClear}
                  isLoading={isLoading}
                />
                <div className="mt-4">
                  <ScreenRegionCapture onCapture={handleImageSelect} disabled={isLoading} />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Mẹo: Nhấn nút để chọn một vùng trên màn hình. Ảnh vùng chọn sẽ được gửi để nhận diện.</p>
                </div>
                {/* Removed batch processing */}
                <div className="mt-4">
                  <LiveTabRecognizer
                    onFrame={async (file) => {
                      // Bỏ qua frame nếu đang bận hoặc mất mạng
                      if (liveBusy || !navigator.onLine) return true; // tiếp tục vòng lặp nhưng không xử lý frame này

                      setLiveBusy(true);
                      try {
                        await handleImageSelect(file);
                      } catch (error) {
                        console.error('Live recognition error:', error);
                        // Không dừng live recognition khi có lỗi mạng
                        if (error instanceof Error && error.message.includes('Không có kết nối mạng')) {
                          console.log('Mất mạng, chờ kết nối lại...');
                        }
                      } finally {
                        setLiveBusy(false);
                      }

                      // Luôn trả về autoContinue để kiểm soát từ checkbox
                      return autoContinue;
                    }}
                    onStart={() => setLiveBusy(false)}
                    disabled={isLoading}
                    intervalMs={2500}
                  />
                  <div className="mt-2 flex items-center gap-3 flex-wrap">
                    <label className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoContinue}
                        onChange={(e) => setAutoContinue(e.target.checked)}
                      />
                      Tự nhận diện liên tục (trực tiếp)
                    </label>

                    <button
                      onClick={toggleFullscreen}
                      className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 transition-colors"
                    >
                      {isFullscreen ? 'Thoát Fullscreen' : 'Fullscreen'}
                    </button>

                    <button
                      onClick={requestNotificationPermission}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                    >
                      Bật Thông báo
                    </button>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Chọn một tab trình duyệt có ảnh chiếc xe.
                      {autoContinue ? (
                        <span className="text-green-600 font-semibold"> ✅ Đang nhận diện liên tục mỗi 2.5s</span>
                      ) : (
                        <span className="text-orange-600 font-semibold"> ⏸️ Chế độ dừng - nhận diện 1 lần rồi dừng</span>
                      )}
                    </p>
                  </div>

                  {needsFocus && (
                    <div className="mt-2 p-2 bg-yellow-100 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded">
                      <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-300">
                        <span>⚠️</span>
                        <span className="text-sm font-medium">Tab cần focus để nhận diện liên tục!</span>
                      </div>
                    </div>
                  )}
                </div>
              </section>
              <section aria-labelledby="results-title">
                <h2 id="results-title" className="text-2xl font-bold text-gray-800 dark:text-white mb-4">2. Kết quả nhận diện mới nhất</h2>
                <VehicleInfoCard
                  info={vehicleInfo}
                  isLoading={isLoading && loadingStep.includes('phân tích')}
                  error={infoError}
                  hasImage={!!imageUrl}
                />

                {/* Network status and retry info */}
                {!isOnline && (
                  <div className="mt-4 p-3 bg-orange-100 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-700 rounded-lg">
                    <div className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                      <span>📡</span>
                      <span className="font-medium">Mất kết nối mạng</span>
                    </div>
                    <p className="text-sm text-orange-600 dark:text-orange-400 mt-1">
                      App sẽ tự động thử lại khi có mạng trở lại
                    </p>
                  </div>
                )}

                {isRetrying && (
                  <div className="mt-4 p-3 bg-blue-100 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                      <span>🔄</span>
                      <span className="font-medium">Đang thử lại...</span>
                    </div>
                    <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                      Lần thử: {retryCount}/5 - App sẽ tự động thử lại
                    </p>
                  </div>
                )}

                {isOnline && !isRetrying && retryCount > 0 && (
                  <div className="mt-4 p-3 bg-green-100 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                      <span>✅</span>
                      <span className="font-medium">Kết nối mạng ổn định</span>
                    </div>
                    <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                      App đã kết nối lại thành công
                    </p>
                  </div>
                )}
                {history.length > 0 && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
                    📊 Xem lịch sử 5 kết quả gần nhất ở cột bên phải →
                  </p>
                )}
              </section>
            </div>

            {/* Right Column: History table */}
            <div className="lg:sticky lg:top-8">
              {/* History of recognition results */}
              {history.length > 0 && (
                <section className="mt-6 bg-white dark:bg-gray-800 shadow-lg rounded-xl p-4">
                  <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">📊 Lịch sử nhận diện (5 gần nhất)</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                          <th className="py-2 pr-3">#</th>
                          <th className="py-2 pr-3">Ảnh</th>
                          <th className="py-2 pr-3">Thời gian</th>
                          <th className="py-2 pr-3">Hãng</th>
                          <th className="py-2 pr-3">Model</th>
                          <th className="py-2 pr-3">Loại</th>
                          <th className="py-2 pr-3">Màu</th>
                          <th className="py-2 pr-3">Chỗ ngồi</th>
                          <th className="py-2 pr-3">Biển số</th>
                          <th className="py-2 pr-3">Phiên bản</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.map((h, index) => (
                          <tr key={h.id} className="border-b border-gray-100 dark:border-gray-700/50">
                            <td className="py-2 pr-3 text-center font-semibold text-blue-600 dark:text-blue-400">
                              {index + 1}
                            </td>
                            <td className="py-2 pr-3">
                              <img src={h.imageUrl} alt="thumb" className="w-14 h-10 object-cover rounded" />
                            </td>
                            <td className="py-2 pr-3 text-gray-500 dark:text-gray-400">{new Date(h.timestamp).toLocaleTimeString()}</td>
                            <td className="py-2 pr-3">{h.info.make || 'N/A'}</td>
                            <td className="py-2 pr-3">{h.info.model || 'N/A'}</td>
                            <td className="py-2 pr-3">{h.info.type || 'N/A'}</td>
                            <td className="py-2 pr-3">{h.info.color || 'N/A'}</td>
                            <td className="py-2 pr-3">{h.info.seats ?? 'N/A'}</td>
                            <td className="py-2 pr-3">{h.info.licensePlateColor || 'N/A'}</td>
                            <td className="py-2 pr-3">{h.info.version || 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>

          </div>
        </div>
      </main>
      <footer className="text-center p-4 mt-8 text-sm text-gray-500 dark:text-gray-400">
        <p>Powered by Gemini AI</p>
      </footer>
    </div>
  );
};

export default App;
