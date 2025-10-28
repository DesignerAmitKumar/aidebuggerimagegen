
import { Modality } from "@google/genai";

export type ImagePart = {
  inlineData: {
    data: string;
    mimeType: string;
  };
};

export type TextPart = {
  text: string;
};

export type ContentPart = ImagePart | TextPart;

export interface MerchProduct {
  id: string;
  name: string;
  image: string; // URL or base64
  base64?: string; // Base64 representation of the image
  mimeType?: string;
}

export enum AppMode {
  ImageEditor = 'IMAGE_EDITOR',
  MerchMockup = 'MERCH_MOCKUP',
}
