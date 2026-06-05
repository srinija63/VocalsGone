import { useMutation } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { getErrorMessage } from '../api/client';
import { exportCustomMix } from '../api/jobs';
import { Alert } from '../components/Alert';
import { VolumeSlider } from '../components/VolumeSlider';
import { Waveform } from '../components/Waveform';
import { useAudioMixer } from '../hooks/useAudioMixer';
import { btnPrimaryClass, btnSecondaryClass, cardClass } from '../styles/ui';
import { formatTime } from '../utils/formatTime';

interface MixerPageProps {
  jobId: string;
  vocalsUrl: string;
  instrumentalUrl: string;
  onReset: () => void;
}

export function MixerPage({
  jobId,
  vocalsUrl,
  instrumentalUrl,
  onReset,
}: MixerPageProps) {
  const [mixerState, controls] = useAudioMixer(vocalsUrl, instrumentalUrl);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportUrl, setExportUrl] = useState<string | null>(null);

  const exportMutation = useMutation({
    mutationFn: () =>
      exportCustomMix({
        jobId,
        vocalsVolume: mixerState.vocalsVolume / 100,
        musicVolume: mixerState.musicVolume / 100,
      }),
    onSuccess: (data) => {
      setExportUrl(data.downloadUrl);
      setExportError(null);
    },
    onError: (err) => {
      setExportError(getErrorMessage(err));
    },
  });

  const handleSeek = useCallback(
    (time: number) => {
      controls.seek(time);
    },
    [controls]
  );

  const togglePlay = () => {
    if (mixerState.isPlaying) {
      controls.pause();
    } else {
      controls.play();
    }
  };

  if (mixerState.error) {
    return (
      <div className="space-y-4">
        <Alert variant="error" message={mixerState.error} />
        <button type="button" className={btnSecondaryClass} onClick={onReset}>
          Start over
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="text-center sm:text-left">
        <h2 className="text-2xl font-bold text-white">Audio mixer</h2>
        <p className="text-slate-400">Adjust vocal and music levels in real time</p>
      </section>

      {!mixerState.isReady ? (
        <div className={`${cardClass} flex items-center justify-center py-12`}>
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-brand-400" />
          <span className="ml-4 text-slate-400">Loading tracks...</span>
        </div>
      ) : (
        <>
          <div className={`${cardClass} space-y-4`}>
            <Waveform
              url={instrumentalUrl}
              currentTime={mixerState.currentTime}
              duration={mixerState.duration}
              onSeek={handleSeek}
            />
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>{formatTime(mixerState.currentTime)}</span>
              <span>{formatTime(mixerState.duration)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={mixerState.duration || 1}
              step={0.01}
              value={mixerState.currentTime}
              onChange={(e) => controls.seek(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-brand-400"
              aria-label="Seek"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={btnPrimaryClass} onClick={togglePlay}>
                {mixerState.isPlaying ? 'Pause' : 'Play'}
              </button>
              <button type="button" className={btnSecondaryClass} onClick={onReset}>
                New upload
              </button>
            </div>
          </div>

          <div className={`${cardClass} grid gap-6 sm:grid-cols-2`}>
            <VolumeSlider
              label="Vocals volume"
              value={mixerState.vocalsVolume}
              onChange={controls.setVocalsVolume}
              colorClass="text-pink-400"
            />
            <VolumeSlider
              label="Music volume"
              value={mixerState.musicVolume}
              onChange={controls.setMusicVolume}
              colorClass="text-cyan-400"
            />
          </div>

          <div className={`${cardClass} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
            <div>
              <h3 className="font-semibold text-white">Download custom mix</h3>
              <p className="text-sm text-slate-400">
                Export a WAV with your current volume settings
              </p>
            </div>
            <button
              type="button"
              className={`${btnPrimaryClass} shrink-0`}
              disabled={exportMutation.isPending}
              onClick={() => exportMutation.mutate()}
            >
              {exportMutation.isPending ? 'Exporting...' : 'Download custom mix'}
            </button>
          </div>

          {exportError && <Alert variant="error" message={exportError} />}
          {exportUrl && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              Mix ready!{' '}
              <a
                href={exportUrl}
                download
                className="font-semibold underline hover:text-white"
              >
                Download WAV
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
}
