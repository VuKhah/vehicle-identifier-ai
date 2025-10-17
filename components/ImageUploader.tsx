
import React, { useRef, useEffect } from 'react';
import { clipboardToFile } from '../utils/fileUtils';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  imageUrl: string | null;
  onClear: () => void;
  isLoading: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, imageUrl, onClear, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handlePaste = async (event: React.ClipboardEvent) => {
    event.preventDefault();

    if (isLoading) return;

    try {
      const file = await clipboardToFile();
      if (file) {
        onImageSelect(file);
      }
    } catch (error) {
      console.error('Error handling paste:', error);
    }
  };

  // Thêm event listener cho paste
  useEffect(() => {
    const handleGlobalPaste = async (event: ClipboardEvent) => {
      // Chỉ xử lý khi không có input nào đang focus
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      if (isLoading) return;

      try {
        const file = await clipboardToFile();
        if (file) {
          onImageSelect(file);
        }
      } catch (error) {
        console.error('Error handling global paste:', error);
      }
    };

    document.addEventListener('paste', handleGlobalPaste);
    return () => {
      document.removeEventListener('paste', handleGlobalPaste);
    };
  }, [onImageSelect, isLoading]);

  return (
    <div className="w-full">
      <div
        className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors duration-200 bg-white dark:bg-gray-800"
        onClick={handleClick}
        onPaste={handlePaste}
        tabIndex={0}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
          disabled={isLoading}
        />
        {imageUrl ? (
          <img src={imageUrl} alt="Xem trước" className="max-h-64 w-auto mx-auto rounded-md object-contain" />
        ) : (
          <div className="flex flex-col items-center justify-center space-y-3">
            <svg className="w-12 h-12 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-blue-600 dark:text-blue-400">Nhấn để tải lên</span> hoặc kéo và thả
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              PNG, JPG, WEBP • <span className="text-green-600 dark:text-green-400">Ctrl+V để dán từ clipboard</span>
            </p>
          </div>
        )}
      </div>
      {imageUrl && (
        <button
          onClick={onClear}
          disabled={isLoading}
          className="mt-4 w-full bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600 disabled:bg-gray-400 transition-colors duration-200"
        >
          Xóa ảnh
        </button>
      )}
    </div>
  );
};
