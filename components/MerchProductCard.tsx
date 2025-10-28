
import React from 'react';
import { MerchProduct } from '../types';
import ActionButton from './ActionButton';
import Spinner from './Spinner';

interface MerchProductCardProps {
  product: MerchProduct;
  logoUrl: string | null;
  onGenerateMockup: (product: MerchProduct) => void;
  generatedMockupUrl: string | null;
  isLoading: boolean;
  canGenerate: boolean;
  onDownloadMockup: (id: string, url: string, name: string) => void; // New prop for download handler
}

const MerchProductCard: React.FC<MerchProductCardProps> = ({
  product,
  logoUrl,
  onGenerateMockup,
  generatedMockupUrl,
  isLoading,
  canGenerate,
  onDownloadMockup, // Destructure new prop
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-4 flex flex-col items-center border border-gray-200">
      <h3 className="text-lg font-semibold mb-3 text-gray-800">{product.name}</h3>
      <div className="relative w-full h-40 mb-4 bg-gray-50 rounded-md overflow-hidden flex items-center justify-center">
        {generatedMockupUrl ? (
          <img src={generatedMockupUrl} alt={`${product.name} mockup`} className="max-w-full max-h-full object-contain" />
        ) : (
          <img src={product.image} alt={product.name} className="max-w-full max-h-full object-contain" />
        )}
        {isLoading && (
          <div className="absolute inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center rounded-md">
            <Spinner message="Generating..." className="text-white" />
          </div>
        )}
      </div>

      <div className="flex flex-col w-full space-y-2"> {/* Wrapper for action buttons */}
        <ActionButton
          onClick={() => onGenerateMockup(product)}
          isLoading={isLoading}
          disabled={!canGenerate || isLoading}
          className="w-full text-sm"
        >
          Generate Mockup
        </ActionButton>
        {generatedMockupUrl && (
          <ActionButton
            onClick={() => onDownloadMockup(product.id, generatedMockupUrl, product.name)}
            disabled={isLoading || !generatedMockupUrl}
            className="w-full text-sm bg-green-600 hover:bg-green-700 focus:ring-green-500"
          >
            Download Mockup
          </ActionButton>
        )}
      </div>
      {logoUrl && !generatedMockupUrl && (
         <p className="mt-2 text-xs text-gray-500 text-center">
            Upload your logo, then generate mockups.
         </p>
      )}
    </div>
  );
};

export default MerchProductCard;
