import { useQuery } from '@tanstack/react-query';
import { fetchJobStatus } from '../api/jobs';
import type { JobStatusCompletedResponse, JobStatusResponse } from '../types';

const POLL_INTERVAL_MS = 3000;

export function useJobPolling(jobId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ['job', jobId],
    queryFn: () => {
      if (!jobId) throw new Error('No job ID');
      return fetchJobStatus(jobId);
    },
    enabled: enabled && Boolean(jobId),
    refetchInterval: (query) => {
      const data = query.state.data as JobStatusResponse | undefined;
      if (!data || data.status === 'completed' || data.status === 'failed') {
        return false;
      }
      return POLL_INTERVAL_MS;
    },
  });
}

export function isJobCompleted(
  data: JobStatusResponse | undefined
): data is JobStatusCompletedResponse {
  return data?.status === 'completed';
}
