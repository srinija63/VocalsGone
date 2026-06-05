import { useEffect, useState } from 'react';
import { Alert } from './components/Alert';
import { Layout } from './components/Layout';
import { isJobCompleted, useJobPolling } from './hooks/useJobPolling';
import { MixerPage } from './pages/MixerPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { UploadPage } from './pages/UploadPage';
import type { AppView, JobStatusCompletedResponse } from './types';

export default function App() {
  const [view, setView] = useState<AppView>('upload');
  const [jobId, setJobId] = useState<string | null>(null);
  const [completedJob, setCompletedJob] = useState<JobStatusCompletedResponse | null>(null);
  const [processingError, setProcessingError] = useState<string | null>(null);

  const { data: jobData, error: pollError } = useJobPolling(
    jobId,
    view === 'processing' && Boolean(jobId)
  );

  useEffect(() => {
    if (!jobData) return;

    if (jobData.status === 'failed') {
      setProcessingError(jobData.error);
      setJobId(null);
      setView('upload');
      return;
    }

    if (isJobCompleted(jobData)) {
      setProcessingError(null);
      setCompletedJob(jobData);
      setView('mixer');
    }
  }, [jobData]);

  const handleUploadComplete = (id: string) => {
    setProcessingError(null);
    setJobId(id);
    setView('processing');
  };

  const handleReset = () => {
    setJobId(null);
    setCompletedJob(null);
    setProcessingError(null);
    setView('upload');
  };

  const failedMessage = processingError ?? (pollError ? String(pollError) : null);

  return (
    <Layout>
      {failedMessage && view === 'upload' && (
        <div className="mb-6">
          <Alert variant="error" message={failedMessage} />
        </div>
      )}

      {view === 'upload' && <UploadPage onUploadComplete={handleUploadComplete} />}

      {view === 'processing' && <ProcessingPage />}

      {view === 'processing' && pollError && (
        <div className="mb-6">
          <Alert variant="error" message={failedMessage ?? 'Failed to check job status'} />
        </div>
      )}

      {view === 'mixer' && jobId && completedJob && (
        <MixerPage
          jobId={jobId}
          vocalsUrl={completedJob.vocalsUrl}
          instrumentalUrl={completedJob.instrumentalUrl}
          onReset={handleReset}
        />
      )}
    </Layout>
  );
}
