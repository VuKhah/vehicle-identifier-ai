
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center space-x-3">
          <svg className="h-8 w-8 text-blue-600 dark:text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3.414A1 1 0 0110 3h4a1 1 0 01.707.293l3.586 3.586A1 1 0 0119 7.586V13a1 1 0 01-1 1h-2a1 1 0 00-1 1v2a1 1 0 01-1 1H7a1 1 0 01-1-1v-2a1 1 0 00-1-1H3a1 1 0 01-1-1V7.586a1 1 0 01.293-.707L5.293 3.293A1 1 0 016 3h3v.414z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 21h4" />
          </svg>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Nhận diện xe bằng AI
          </h1>
        </div>
      </div>
    </header>
  );
};
