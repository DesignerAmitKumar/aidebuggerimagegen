
import React, { useState, useEffect, useCallback } from 'react';
import { AppMode, MerchProduct } from './types';
import { editImageWithGemini, generateMerchMockup } from './services/geminiService';
import { PLACEHOLDER_MERCH_PRODUCTS } from './constants';
import ImageUpload from './components/ImageUpload';
import ActionButton from './components/ActionButton';
import ResultDisplay from './components/ResultDisplay';
import Spinner from './components/Spinner';
import MerchProductCard from './components/MerchProductCard';

// Helper to convert File to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Remove the data URL prefix (e.g., "data:image/png;base64,")
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Failed to read file as Data URL.'));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

// Helper to convert Image URL to Base64
const imageUrlToBase64 = async (url: string): Promise<{ base64: string; mimeType: string }> => {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const parts = reader.result.split(',');
        const mimeType = parts[0].split(';')[0].split(':')[1];
        const base64 = parts[1];
        resolve({ base64, mimeType });
      } else {
        reject(new Error('Failed to convert image URL to Base64.'));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(blob);
  });
};

function App() {
  const [appMode, setAppMode] = useState<AppMode>(AppMode.ImageEditor);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePrompt, setImagePrompt] = useState<string>('');
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [isImageEditingLoading, setIsImageEditingLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Merch Mockup states
  const [logoImageFile, setLogoImageFile] = useState<File | null>(null);
  const [merchProducts, setMerchProducts] = useState<MerchProduct[]>([]);
  const [generatedMockups, setGeneratedMockups] = useState<Record<string, string | null>>({});
  const [isMerchLoading, setIsMerchLoading] = useState<Record<string, boolean>>({});
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);

  const fetchProductBase64 = useCallback(async () => {
    const productsWithBase64 = await Promise.all(
      PLACEHOLDER_MERCH_PRODUCTS.map(async (product) => {
        try {
          const { base64, mimeType } = await imageUrlToBase64(product.image);
          return { ...product, base64, mimeType };
        } catch (e) {
          console.error(`Failed to load base64 for product ${product.name}:`, e);
          return product; // Return original if conversion fails
        }
      })
    );
    setMerchProducts(productsWithBase64);
  }, []);

  useEffect(() => {
    fetchProductBase64();
  }, [fetchProductBase64]);

  const handleImageFileSelected = useCallback((file: File) => {
    setSelectedImageFile(file);
    setEditedImageUrl(null); // Clear previous result
    setError(null);
  }, []);

  const handleLogoFileSelected = useCallback((file: File) => {
    setLogoImageFile(file);
    setLogoPreviewUrl(URL.createObjectURL(file));
    setGeneratedMockups({}); // Clear previous mockups
    setError(null);
  }, []);

  const handleEditImage = useCallback(async () => {
    if (!selectedImageFile || !imagePrompt) {
      setError('Please upload an image and provide a prompt.');
      return;
    }

    setIsImageEditingLoading(true);
    setError(null);
    setEditedImageUrl(null);

    try {
      const base64Image = await fileToBase64(selectedImageFile);
      const mimeType = selectedImageFile.type;
      const resultUrl = await editImageWithGemini(base64Image, mimeType, imagePrompt);
      setEditedImageUrl(resultUrl);
    } catch (err: unknown) {
      console.error('Image editing failed:', err);
      setError(`Failed to edit image: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsImageEditingLoading(false);
    }
  }, [selectedImageFile, imagePrompt]);

  const handleDownloadImage = useCallback(() => {
    if (editedImageUrl) {
      const link = document.createElement('a');
      link.href = editedImageUrl;
      link.download = `gemini-edited-image-${Date.now()}.png`; // Provide a default filename
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [editedImageUrl]);

  const handleGenerateMerchMockup = useCallback(async (product: MerchProduct) => {
    if (!logoImageFile) {
      setError('Please upload your logo first.');
      return;
    }
    if (!product.base64 || !product.mimeType) {
      setError(`Product image data not available for ${product.name}.`);
      return;
    }

    setIsMerchLoading(prev => ({ ...prev, [product.id]: true }));
    setError(null);

    try {
      const logoBase64 = await fileToBase64(logoImageFile);
      const logoMimeType = logoImageFile.type;

      const resultUrl = await generateMerchMockup(
        logoBase64,
        logoMimeType,
        product.base64,
        product.mimeType,
        product.name
      );

      setGeneratedMockups(prev => ({ ...prev, [product.id]: resultUrl }));
    } catch (err: unknown) {
      console.error(`Merch mockup generation failed for ${product.name}:`, err);
      setError(`Failed to generate mockup for ${product.name}: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsMerchLoading(prev => ({ ...prev, [product.id]: false }));
    }
  }, [logoImageFile, merchProducts]); // Added merchProducts to dependencies for product.base64/mimeType updates

  const handleDownloadMerchMockup = useCallback((id: string, url: string, name: string) => {
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.download = `gemini-merch-mockup-${name.replace(/\s/g, '-')}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, []);

  const currentImagePreviewUrl = selectedImageFile ? URL.createObjectURL(selectedImageFile) : null;

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8">
      <h1 className="text-4xl font-extrabold text-center text-gray-900 mb-8 sm:mb-10 lg:mb-12">
        Gemini Image Magic
      </h1>

      <div className="flex justify-center space-x-4 mb-8">
        <button
          onClick={() => setAppMode(AppMode.ImageEditor)}
          className={`px-6 py-2 rounded-full text-lg font-medium transition-all duration-300
            ${appMode === AppMode.ImageEditor
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
          `}
        >
          Image Editor
        </button>
        <button
          onClick={() => setAppMode(AppMode.MerchMockup)}
          className={`px-6 py-2 rounded-full text-lg font-medium transition-all duration-300
            ${appMode === AppMode.MerchMockup
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
          `}
        >
          Merch Mockups
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md relative mb-6" role="alert">
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline ml-2">{error}</span>
        </div>
      )}

      {appMode === AppMode.ImageEditor && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Input Panel */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Your Image</h2>
            <div className="mb-6">
              <label htmlFor="image-upload-editor" className="block text-sm font-medium text-gray-700 mb-2">
                1. Upload Image
              </label>
              <ImageUpload
                onImageSelected={handleImageFileSelected}
                label="to edit"
                currentImageUrl={currentImagePreviewUrl}
                className="min-h-[150px]"
              />
            </div>

            <div className="mb-6">
              <label htmlFor="image-prompt" className="block text-sm font-medium text-gray-700 mb-2">
                2. Describe your edit
              </label>
              <textarea
                id="image-prompt"
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 resize-y min-h-[100px]"
                placeholder="e.g., Add a retro filter, Remove the person in the background, Change the sky to a sunset."
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
              />
            </div>

            <div className="flex justify-center flex-wrap gap-4"> {/* Adjusted for multiple buttons */}
              <ActionButton
                onClick={handleEditImage}
                isLoading={isImageEditingLoading}
                loadingText="Generating Edit..."
                disabled={!selectedImageFile || !imagePrompt}
                className="w-full sm:w-auto"
              >
                Generate Edited Image
              </ActionButton>
              {editedImageUrl && (
                <ActionButton
                  onClick={handleDownloadImage}
                  disabled={isImageEditingLoading || !editedImageUrl}
                  className="w-full sm:w-auto bg-green-600 hover:bg-green-700 focus:ring-green-500"
                >
                  Download Edited Image
                </ActionButton>
              )}
            </div>
          </div>

          {/* Result Display */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col items-center justify-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Edited Image</h2>
            {isImageEditingLoading ? (
              <Spinner message="Applying edits..." className="h-64" />
            ) : (
              <ResultDisplay
                imageUrl={editedImageUrl}
                altText="edited image"
                className="w-full h-80"
              />
            )}
          </div>
        </div>
      )}

      {appMode === AppMode.MerchMockup && (
        <div className="grid grid-cols-1 gap-8 items-start">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Merchandise Mockup Generator</h2>

            <div className="mb-8">
              <label htmlFor="logo-upload" className="block text-sm font-medium text-gray-700 mb-2">
                1. Upload Your Logo
              </label>
              <ImageUpload
                onImageSelected={handleLogoFileSelected}
                label="logo"
                currentImageUrl={logoPreviewUrl}
                className="min-h-[120px]"
              />
              {!logoImageFile && (
                <p className="mt-2 text-sm text-gray-500">
                  Upload your brand logo (e.g., PNG with transparency) to get started.
                </p>
              )}
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-4">2. Select Products for Mockup</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {merchProducts.map((product) => (
                <MerchProductCard
                  key={product.id}
                  product={product}
                  logoUrl={logoPreviewUrl}
                  onGenerateMockup={handleGenerateMerchMockup}
                  generatedMockupUrl={generatedMockups[product.id]}
                  isLoading={isMerchLoading[product.id] || false}
                  canGenerate={!!logoImageFile}
                  onDownloadMockup={handleDownloadMerchMockup} // Pass the download handler
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
