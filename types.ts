export enum AppState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface UploadedImage {
  file: File;
  previewUrl: string;
  base64: string;
}

export interface GenerationResult {
  imageUrl: string;
  metadata: {
    processingTimeMs: number;
    model: string;
    resolution: string;
    usageId: string;
  };
}
