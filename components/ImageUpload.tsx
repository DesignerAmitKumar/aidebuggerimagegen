
import React from 'react';

interface ImageUploadProps {
  onImageSelected: (file: File) => void;
  label: string;
  accept?: string;
  className?: string;
  currentImageUrl?: string | null;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageSelected,
  label,
  accept = 'image/*',
  className = '',
  currentImageUrl = null,
}) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onImageSelected(event.target.files[0]);
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition-colors duration-200 ${className}`}>
      <label htmlFor={`file-upload-${label.replace(/\s/g, '-')}`} className="cursor-pointer">
        <input
          id={`file-upload-${label.replace(/\s/g, '-')}`}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />
        {currentImageUrl ? (
          <img src={currentImageUrl} alt="Uploaded preview" className="max-w-full h-32 object-contain mx-auto mb-2 rounded-md" />
        ) : (
          <div className="flex flex-col items-center">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              ></path>
            </svg>
            <p className="mt-2 text-sm text-gray-600 font-medium">
              <span className="text-blue-600 font-semibold">Click to upload</span> {label}
            </p>
            <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 10MB</p>
          </div>
        )}
      </label>
    </div>
  );
};

export default ImageUpload;
