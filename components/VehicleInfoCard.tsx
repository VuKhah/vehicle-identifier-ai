import React from 'react';
import type { VehicleInfo } from '../types';
import { Spinner } from './Spinner';

interface VehicleInfoCardProps {
  info: VehicleInfo | null;
  isLoading: boolean;
  error: string | null;
  hasImage: boolean;
}

const InfoRow: React.FC<{ label: string; value: string | number | null }> = ({ label, value }) => (
  <div className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-700">
    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
    <dd className="text-sm font-semibold text-gray-900 dark:text-white text-right">
      {value !== null && value !== '' ? value : <span className="text-gray-400 italic">Không xác định</span>}
    </dd>
  </div>
);

export const VehicleInfoCard: React.FC<VehicleInfoCardProps> = ({ info, isLoading, error, hasImage }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full">
          <Spinner />
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">Đang phân tích hình ảnh...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center text-red-500">
          <svg className="w-12 h-12 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="http://www.w3.org/2000/svg" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-semibold">Đã xảy ra lỗi</p>
          <p className="text-sm">{error}</p>
        </div>
      );
    }
    if (info) {
      const vehicleDetails = [
        { label: 'Hãng xe', value: info.make },
        { label: 'Model xe', value: info.model },
        { label: 'Phiên bản', value: info.version },
        { label: 'Màu sắc', value: info.color },
        { label: 'Số chỗ ngồi', value: info.seats },
        { label: 'Màu biển số', value: info.licensePlateColor },
      ];

      return (
        <dl>
          {vehicleDetails.map(({ label, value }) => (
            <InfoRow key={label} label={label} value={value} />
          ))}
        </dl>
      );
    }
    if (!hasImage) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-gray-500 dark:text-gray-400">Vui lòng tải lên một hình ảnh để bắt đầu nhận diện.</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Kết quả sẽ được hiển thị ở đây.</p>
            </div>
        );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 h-full min-h-[340px] flex flex-col justify-center">
        {renderContent()}
    </div>
  );
};