
import React from 'react';

interface ResultDisplayProps {
  imageUrl: string | null;
  altText: string;
  className?: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ imageUrl, altText, className = '' }) => {
  return (
    <div className={`flex flex-col items-center justify-center border border-gray-300 rounded-lg p-4 h-full min-h-[200px] bg-white shadow-sm ${className}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={altText} className="max-w-full max-h-full object-contain rounded-md" />
      ) : (
        <p className="text-gray-500 text-center">Your {altText} will appear here.</p>
      )}
    </div>
  );
};

export default ResultDisplay;
