export interface InsertDocument {
  title: string;
  fileName: string;
  filePath: string;
  fileType?: string;
  fileSize?: number;
  uploadedBy?: string;
}

export interface SelectDocument {
  id: string;
  title: string;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number | null;
  uploadedBy: string | null;
  createdAt: number;
}

export interface DocumentWithUrl extends SelectDocument {
  downloadUrl: string;
}