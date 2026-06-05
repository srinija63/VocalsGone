export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Job {
  id: string;
  status: JobStatus;
  originalFilename: string;
  vocalsPath?: string;
  instrumentalPath?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UploadResponse {
  jobId: string;
}

export interface JobStatusProcessingResponse {
  status: 'pending' | 'processing';
}

export interface JobStatusCompletedResponse {
  status: 'completed';
  vocalsUrl: string;
  instrumentalUrl: string;
}

export interface JobStatusFailedResponse {
  status: 'failed';
  error: string;
}

export type JobStatusResponse =
  | JobStatusProcessingResponse
  | JobStatusCompletedResponse
  | JobStatusFailedResponse;

export interface ExportRequest {
  jobId: string;
  vocalsVolume: number;
  musicVolume: number;
}

export interface ExportResponse {
  downloadUrl: string;
}

export type AppView = 'upload' | 'processing' | 'mixer';
