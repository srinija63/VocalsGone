import { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

interface WaveformProps {
  url: string;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

export function Waveform({ url, currentTime, duration, onSeek }: WaveformProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const isSeekingRef = useRef(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      url,
      height: 80,
      waveColor: '#334155',
      progressColor: '#38bdf8',
      cursorColor: '#7dd3fc',
      barWidth: 2,
      barGap: 2,
      barRadius: 2,
      normalize: true,
      interact: true,
    });

    wavesurferRef.current = ws;

    ws.on('interaction', () => {
      isSeekingRef.current = true;
      onSeek(ws.getCurrentTime());
      setTimeout(() => {
        isSeekingRef.current = false;
      }, 100);
    });

    return () => {
      ws.destroy();
      wavesurferRef.current = null;
    };
  }, [url, onSeek]);

  useEffect(() => {
    const ws = wavesurferRef.current;
    if (!ws || isSeekingRef.current || duration <= 0) return;

    const wsTime = ws.getCurrentTime();
    if (Math.abs(wsTime - currentTime) > 0.15) {
      ws.seekTo(currentTime / duration);
    }
  }, [currentTime, duration]);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40 p-2"
    />
  );
}
