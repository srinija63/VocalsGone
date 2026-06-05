interface ProcessingPageProps {
  filename?: string;
}

export function ProcessingPage({ filename }: ProcessingPageProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="relative mb-8">
        <div className="h-20 w-20 animate-spin rounded-full border-4 border-slate-700 border-t-brand-400" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="h-8 w-8 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z"
            />
          </svg>
        </div>
      </div>
      <h2 className="mb-2 text-2xl font-bold text-white">Separating vocals...</h2>
      <p className="mb-1 max-w-md text-slate-400">
        AI is analyzing your track. This may take a few minutes depending on length.
      </p>
      {filename && (
        <p className="mt-4 rounded-lg bg-slate-800/60 px-4 py-2 text-sm text-slate-300">
          {filename}
        </p>
      )}
      <p className="mt-6 text-xs text-slate-500">Checking status every 3 seconds</p>
    </div>
  );
}
