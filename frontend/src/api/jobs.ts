import type {
  ExportRequest,
  ExportResponse,
  JobStatusResponse,
  UploadResponse,
} from '../types';
import { apiClient } from './client';

export async function uploadFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await apiClient.post<UploadResponse>('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (event.total && onProgress) {
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    },
  });

  return data;
}

export async function fetchJobStatus(jobId: string): Promise<JobStatusResponse> {
  const { data } = await apiClient.get<JobStatusResponse>(`/api/jobs/${jobId}`);
  return data;
}

export async function exportCustomMix(payload: ExportRequest): Promise<ExportResponse> {
  const { data } = await apiClient.post<ExportResponse>('/api/export', payload);
  return data;
}
