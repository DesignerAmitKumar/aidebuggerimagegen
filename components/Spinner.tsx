
import React from 'react';

interface SpinnerProps {
  message?: string;
  className?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ message = 'Loading...', className = '' }) => {
  return (
    <div className={`flex flex-col items-center justify-center p-4 ${className}`}>
      <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-500"></div>
      {message && <p className="mt-3 text-lg text-gray-700">{message}</p>}
    </div>
  );
};

export default Spinner;
