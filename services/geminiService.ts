
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { ContentPart, ImagePart } from '../types';
import { GEMINI_IMAGE_MODEL } from '../constants';

// Utility to create a new GoogleGenAI instance right before an API call
// to ensure it uses the most up-to-date API key.
const getGeminiClient = () => {
  // Ensure process.env.API_KEY is available in the environment.
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string,
): Promise<string> => {
  const ai = getGeminiClient();

  try {
    const contents: ContentPart[] = [
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      },
      {
        text: prompt,
      },
    ];

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_IMAGE_MODEL,
      contents: { parts: contents },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const imageDataPart = response.candidates?.[0]?.content?.parts?.[0] as ImagePart;
    if (imageDataPart && imageDataPart.inlineData) {
      return `data:${imageDataPart.inlineData.mimeType};base64,${imageDataPart.inlineData.data}`;
    }
    throw new Error("No image data found in the response.");
  } catch (error: unknown) {
    console.error("Error editing image with Gemini:", error);
    if (error instanceof Error && error.message.includes("Requested entity was not found.")) {
      // Handle API key specific error for Veo, though this model typically doesn't need it.
      // For image editing, this might indicate other issues, but we include the pattern.
      throw new Error("API Key might be invalid or not selected. Please select a valid API key.");
    }
    throw new Error(`Failed to edit image: ${error instanceof Error ? error.message : String(error)}`);
  }
};

export const generateMerchMockup = async (
  logoBase64: string,
  logoMimeType: string,
  productBase64: string,
  productMimeType: string,
  productName: string,
): Promise<string> => {
  const ai = getGeminiClient();

  try {
    const contents: ContentPart[] = [
      {
        inlineData: {
          data: productBase64,
          mimeType: productMimeType,
        },
      },
      {
        text: `Overlay the following image (which is a logo) onto this ${productName} image. Ensure it looks natural and well-integrated, suitable for a merchandise mockup.`,
      },
      {
        inlineData: {
          data: logoBase64,
          mimeType: logoMimeType,
        },
      },
    ];

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_IMAGE_MODEL,
      contents: { parts: contents },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const imageDataPart = response.candidates?.[0]?.content?.parts?.[0] as ImagePart;
    if (imageDataPart && imageDataPart.inlineData) {
      return `data:${imageDataPart.inlineData.mimeType};base64,${imageDataPart.inlineData.data}`;
    }
    throw new Error("No image data found in the response for mockup generation.");
  } catch (error: unknown) {
    console.error("Error generating merch mockup with Gemini:", error);
    if (error instanceof Error && error.message.includes("Requested entity was not found.")) {
      throw new Error("API Key might be invalid or not selected. Please select a valid API key.");
    }
    throw new Error(`Failed to generate mockup: ${error instanceof Error ? error.message : String(error)}`);
  }
};
