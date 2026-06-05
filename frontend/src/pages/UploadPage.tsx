import { useState } from 'react';
import { getErrorMessage } from '../api/client';
import { uploadFile } from '../api/jobs';
import { Alert } from '../components/Alert';
import { FileDropzone } from '../components/FileDropzone';
import { ProgressBar } from '../components/ProgressBar';
import { cardClass } from '../styles/ui';

interface UploadPageProps {
  onUploadComplete: (jobId: string) => void;
}

export function UploadPage({ onUploadComplete }: UploadPageProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setError(null);
    setUploading(true);
    setProgress(0);

    try {
      const { jobId } = await uploadFile(file, setProgress);
      onUploadComplete(jobId);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="text-center">
        <h2 className="mb-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Remove vocals with AI
        </h2>
        <p className="mx-auto max-w-xl text-slate-400">
          Upload a song or video. We separate vocals and instrumentals, then let you mix them in
          real time.
        </p>
      </section>

      {error && <Alert variant="error" message={error} />}

      <FileDropzone onFileSelect={handleUpload} disabled={uploading} />

      {uploading && (
        <div className={cardClass}>
          <ProgressBar value={progress} label="Uploading..." />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: 'Upload', desc: 'Drag & drop or select any audio/video file' },
          { title: 'Separate', desc: 'Demucs AI splits vocals and instrumentals' },
          { title: 'Mix', desc: 'Adjust levels and export your custom mix' },
        ].map((step) => (
          <div key={step.title} className={`${cardClass} text-center sm:text-left`}>
            <h3 className="mb-1 font-semibold text-white">{step.title}</h3>
            <p className="text-sm text-slate-400">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
