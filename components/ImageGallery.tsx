
import React, { useRef, useState, MouseEvent } from 'react';
import type { VehicleImages } from '../types';
import { Spinner } from './Spinner';

interface ZoomableImageProps {
  src: string;
  alt: string;
  zoomLevel?: number;
}

const ZoomableImage: React.FC<ZoomableImageProps> = ({ src, alt, zoomLevel = 2 }) => {
  const [showZoom, setShowZoom] = useState(false);
  const [[x, y], setXY] = useState([0, 0]);
  const [[imgWidth, imgHeight], setImgSize] = useState([0, 0]);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = (e: MouseEvent<HTMLDivElement>) => {
    const { width, height } = e.currentTarget.getBoundingClientRect();
    setImgSize([width, height]);
    setShowZoom(true);
  };

  const handleMouseLeave = () => {
    setShowZoom(false);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { top, left } = containerRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    setXY([x, y]);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      className="relative w-full overflow-hidden rounded-lg shadow-md cursor-zoom-in"
    >
      <img src={src} alt={alt} className="w-full h-auto object-cover block" />
      {showZoom && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            backgroundRepeat: 'no-repeat',
            backgroundImage: `url(${src})`,
            backgroundSize: `${imgWidth * zoomLevel}px ${imgHeight * zoomLevel}px`,
            backgroundPosition: `-${x * zoomLevel - imgWidth / 2}px -${y * zoomLevel - imgHeight / 2}px`,
            opacity: (x > 0 && y > 0 && x < imgWidth && y < imgHeight) ? 1 : 0,
            transition: 'opacity 0.2s',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            borderRadius: 'inherit'
          }}
        />
      )}
    </div>
  );
};


interface ImageGalleryProps {
  images: VehicleImages | null;
  isLoading: boolean;
  error: string | null;
  vehicleName: string | null;
}

const ImagePlaceholder: React.FC<{ title: string }> = ({ title }) => (
  <div className="w-full aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg flex flex-col items-center justify-center space-y-2 p-4">
    <Spinner />
    <p className="text-sm text-gray-500 dark:text-gray-400 text-center">Đang tìm kiếm ảnh...</p>
    <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 text-center">{title}</p>
  </div>
);

const GalleryPlaceholder: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center">
    <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
    <p className="text-gray-500 dark:text-gray-400">Hình ảnh của xe sẽ xuất hiện tại đây.</p>
    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Sau khi nhận diện thành công, hệ thống sẽ tìm kiếm hình ảnh từ Google.</p>
  </div>
);


export const ImageGallery: React.FC<ImageGalleryProps> = ({ images, isLoading, error, vehicleName }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          <ImagePlaceholder title="Góc nhìn phía trước" />
          <ImagePlaceholder title="Góc nhìn phía sau" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center text-red-500">
          <svg className="w-12 h-12 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-semibold">Không thể tìm kiếm ảnh</p>
          <p className="text-sm">{error}</p>
        </div>
      );
    }

    if (images?.front && images?.rear) {
      return (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">Góc nhìn phía trước</h3>
            <ZoomableImage src={images.front} alt={`${vehicleName || 'Vehicle'} - Front View`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">Góc nhìn phía sau</h3>
            <ZoomableImage src={images.rear} alt={`${vehicleName || 'Vehicle'} - Rear View`} />
          </div>
        </div>
      );
    }

    return <GalleryPlaceholder />;
  }

  return (
    <section aria-labelledby="gallery-title" className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 h-full min-h-[340px] flex flex-col">
      <h2 id="gallery-title" className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Hình ảnh tìm kiếm</h2>
      <div className="flex-grow flex flex-col justify-center">
        {renderContent()}
      </div>
    </section>
  );
};
