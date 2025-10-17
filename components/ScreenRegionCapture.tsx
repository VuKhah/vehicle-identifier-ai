import React, { useEffect, useRef, useState } from 'react';
import { canvasToBlob, createFileFromBlob } from '../utils/fileUtils';

interface ScreenRegionCaptureProps {
    onCapture: (file: File) => void;
    disabled?: boolean;
}

export const ScreenRegionCapture: React.FC<ScreenRegionCaptureProps> = ({ onCapture, disabled }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const [selecting, setSelecting] = useState(false);
    const [selection, setSelection] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
    const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);

    const startCapture = async () => {
        if (disabled) return;
        try {
            const mediaStream = await (navigator.mediaDevices as any).getDisplayMedia({
                video: { displaySurface: 'monitor' },
                audio: false
            });
            streamRef.current = mediaStream;
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                await videoRef.current.play();
                setSelecting(true);
            }
        } catch (err) {
            console.error('Failed to start screen capture', err);
        }
    };

    const stopCapture = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        setSelecting(false);
        setSelection(null);
        setStartPoint(null);
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        setStartPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        setSelection({ x: e.clientX - rect.left, y: e.clientY - rect.top, w: 0, h: 0 });
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!startPoint || !overlayRef.current) return;
        const rect = overlayRef.current.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;
        const x = Math.min(startPoint.x, currentX);
        const y = Math.min(startPoint.y, currentY);
        const w = Math.abs(currentX - startPoint.x);
        const h = Math.abs(currentY - startPoint.y);
        setSelection({ x, y, w, h });
    };

    const handleMouseUp = async () => {
        if (!selection || !videoRef.current || !canvasRef.current) return;

        // Vẽ khung hình hiện tại của video lên canvas, sau đó cắt theo selection
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Đồng bộ kích thước canvas với kích thước element overlay để map đúng selection
        const overlay = overlayRef.current!;
        const overlayRect = overlay.getBoundingClientRect();

        // Thiết lập canvas với kích thước vùng chọn
        canvas.width = Math.max(1, Math.floor(selection.w));
        canvas.height = Math.max(1, Math.floor(selection.h));

        // Tính tỉ lệ giữa kích thước element video (rendered) và kích thước stream thực
        const videoRect = (video as any).getBoundingClientRect();
        const scaleX = (video.videoWidth || 1) / Math.max(1, videoRect.width);
        const scaleY = (video.videoHeight || 1) / Math.max(1, videoRect.height);

        // Tính toạ độ cắt trong không gian pixel thực của frame video
        const sx = Math.max(0, Math.floor(selection.x * scaleX));
        const sy = Math.max(0, Math.floor(selection.y * scaleY));
        const sw = Math.max(1, Math.floor(selection.w * scaleX));
        const sh = Math.max(1, Math.floor(selection.h * scaleY));

        try {
            ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
            const blob = await canvasToBlob(canvas, 'image/png');
            const file = createFileFromBlob(blob, 'screen-region.png');
            onCapture(file);
        } catch (err) {
            console.error('Failed to export region', err);
        } finally {
            stopCapture();
        }
    };

    useEffect(() => {
        return () => {
            // Cleanup khi unmount
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(t => t.stop());
            }
        };
    }, []);

    return (
        <div className="w-full">
            <button
                onClick={startCapture}
                disabled={disabled || selecting}
                className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 transition-colors duration-200"
            >
                {selecting ? 'Đang chọn vùng...' : 'Chụp một vùng màn hình'}
            </button>

            {/* Video preview ẩn (chỉ để lấy frame) */}
            <video ref={videoRef} className="hidden" />

            {selecting && (
                <div className="fixed inset-0 z-50">
                    {/* Overlay hiển thị stream toàn màn hình */}
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute inset-4 bg-white dark:bg-gray-900 rounded-lg shadow-xl overflow-hidden">
                        <div className="relative w-full h-full" ref={overlayRef}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                        >
                            {/* Hiển thị stream */}
                            <video ref={videoRef} className="absolute inset-0 w-full h-full object-contain" autoPlay muted playsInline />

                            {/* Khung vùng chọn */}
                            {selection && (
                                <div
                                    className="absolute border-2 border-blue-500 bg-blue-500/10"
                                    style={{ left: selection.x, top: selection.y, width: selection.w, height: selection.h }}
                                />
                            )}

                            {/* Canvas export ẩn */}
                            <canvas ref={canvasRef} className="hidden" />

                            {/* Nút huỷ */}
                            <button
                                onClick={stopCapture}
                                className="absolute top-3 right-3 bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700"
                            >Huỷ</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


