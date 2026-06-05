import { useCallback, useRef, useState } from 'react';
import { btnPrimaryClass, cardClass } from '../styles/ui';

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const ACCEPT =
  'audio/*,video/mp4,video/webm,video/quicktime,.mp3,.wav,.flac,.ogg,.m4a,.mp4,.webm,.mov,.avi,.mkv';

export function FileDropzone({ onFileSelect, disabled }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (file && !disabled) {
        onFileSelect(file);
      }
    },
    [onFileSelect, disabled]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFile(e.dataTransfer.files[0]);
    },
    [handleFile]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      className={`${cardClass} flex flex-col items-center justify-center border-2 border-dashed px-6 py-16 text-center transition ${
        isDragging
          ? 'border-brand-400 bg-brand-500/5'
          : 'border-slate-700 hover:border-slate-600'
      } ${disabled ? 'pointer-events-none opacity-50' : ''}`}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 text-brand-400">
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
      </div>
      <p className="mb-1 text-lg font-semibold text-white">Drop your audio or video here</p>
      <p className="mb-6 text-sm text-slate-400">MP3, WAV, FLAC, MP4, and more · Max 100 MB</p>
      <button
        type="button"
        className={btnPrimaryClass}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        Select file
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        disabled={disabled}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}
