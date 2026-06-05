import { useCallback, useEffect, useRef, useState } from 'react';

export interface AudioMixerState {
  isPlaying: boolean;
  isReady: boolean;
  currentTime: number;
  duration: number;
  vocalsVolume: number;
  musicVolume: number;
  error: string | null;
}

export interface AudioMixerControls {
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setVocalsVolume: (percent: number) => void;
  setMusicVolume: (percent: number) => void;
}

const INITIAL_STATE: AudioMixerState = {
  isPlaying: false,
  isReady: false,
  currentTime: 0,
  duration: 0,
  vocalsVolume: 100,
  musicVolume: 100,
  error: null,
};

function percentToGain(percent: number): number {
  return Math.max(0, Math.min(1, percent / 100));
}

export function useAudioMixer(
  vocalsUrl: string,
  instrumentalUrl: string
): [AudioMixerState, AudioMixerControls] {
  const [state, setState] = useState<AudioMixerState>(INITIAL_STATE);
  const contextRef = useRef<AudioContext | null>(null);
  const vocalsGainRef = useRef<GainNode | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const vocalsSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const musicSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const vocalsBufferRef = useRef<AudioBuffer | null>(null);
  const musicBufferRef = useRef<AudioBuffer | null>(null);
  const startOffsetRef = useRef(0);
  const startTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);

  const stopSources = useCallback(() => {
    try {
      vocalsSourceRef.current?.stop();
      musicSourceRef.current?.stop();
    } catch {
      // already stopped
    }
    vocalsSourceRef.current = null;
    musicSourceRef.current = null;
  }, []);

  const updateTime = useCallback(() => {
    const ctx = contextRef.current;
    if (!ctx || !isPlayingRef.current) return;

    const elapsed = ctx.currentTime - startTimeRef.current + startOffsetRef.current;
    const duration = vocalsBufferRef.current?.duration ?? 0;
    setState((prev) => ({
      ...prev,
      currentTime: Math.min(elapsed, duration),
    }));

    if (elapsed < duration) {
      rafRef.current = requestAnimationFrame(updateTime);
    } else {
      isPlayingRef.current = false;
      startOffsetRef.current = 0;
      setState((prev) => ({
        ...prev,
        isPlaying: false,
        currentTime: duration,
      }));
    }
  }, []);

  const startPlayback = useCallback(
    (offset: number) => {
      const ctx = contextRef.current;
      const vocalsBuffer = vocalsBufferRef.current;
      const musicBuffer = musicBufferRef.current;
      const vocalsGain = vocalsGainRef.current;
      const musicGain = musicGainRef.current;

      if (!ctx || !vocalsBuffer || !musicBuffer || !vocalsGain || !musicGain) return;

      stopSources();

      const vocalsSource = ctx.createBufferSource();
      vocalsSource.buffer = vocalsBuffer;
      vocalsSource.connect(vocalsGain);

      const musicSource = ctx.createBufferSource();
      musicSource.buffer = musicBuffer;
      musicSource.connect(musicGain);

      const when = ctx.currentTime + 0.02;
      vocalsSource.start(when, offset);
      musicSource.start(when, offset);

      vocalsSourceRef.current = vocalsSource;
      musicSourceRef.current = musicSource;
      startTimeRef.current = when;
      startOffsetRef.current = offset;
      isPlayingRef.current = true;

      vocalsSource.onended = () => {
        if (isPlayingRef.current) {
          isPlayingRef.current = false;
          startOffsetRef.current = 0;
          setState((prev) => ({
            ...prev,
            isPlaying: false,
            currentTime: vocalsBuffer.duration,
          }));
        }
      };

      setState((prev) => ({ ...prev, isPlaying: true, currentTime: offset }));
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateTime);
    },
    [stopSources, updateTime]
  );

  useEffect(() => {
    let cancelled = false;

    async function load(): Promise<void> {
      try {
        const ctx = new AudioContext();
        contextRef.current = ctx;

        const vocalsGain = ctx.createGain();
        const musicGain = ctx.createGain();
        const masterGain = ctx.createGain();

        vocalsGain.connect(masterGain);
        musicGain.connect(masterGain);
        masterGain.connect(ctx.destination);

        vocalsGain.gain.value = 1;
        musicGain.gain.value = 1;

        vocalsGainRef.current = vocalsGain;
        musicGainRef.current = musicGain;

        const [vocalsRes, musicRes] = await Promise.all([
          fetch(vocalsUrl),
          fetch(instrumentalUrl),
        ]);

        if (!vocalsRes.ok || !musicRes.ok) {
          throw new Error('Failed to load audio tracks');
        }

        const [vocalsData, musicData] = await Promise.all([
          vocalsRes.arrayBuffer(),
          musicRes.arrayBuffer(),
        ]);

        const [vocalsBuffer, musicBuffer] = await Promise.all([
          ctx.decodeAudioData(vocalsData.slice(0)),
          ctx.decodeAudioData(musicData.slice(0)),
        ]);

        if (cancelled) return;

        vocalsBufferRef.current = vocalsBuffer;
        musicBufferRef.current = musicBuffer;

        setState((prev) => ({
          ...prev,
          isReady: true,
          duration: vocalsBuffer.duration,
          error: null,
        }));
      } catch (err) {
        if (!cancelled) {
          setState((prev) => ({
            ...prev,
            error: err instanceof Error ? err.message : 'Failed to initialize mixer',
          }));
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopSources();
      void contextRef.current?.close();
      contextRef.current = null;
    };
  }, [vocalsUrl, instrumentalUrl, stopSources]);

  const play = useCallback(() => {
    void contextRef.current?.resume();
    startPlayback(startOffsetRef.current);
  }, [startPlayback]);

  const pause = useCallback(() => {
    const ctx = contextRef.current;
    if (!ctx) return;

    const elapsed = ctx.currentTime - startTimeRef.current + startOffsetRef.current;
    startOffsetRef.current = elapsed;
    isPlayingRef.current = false;
    stopSources();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setState((prev) => ({ ...prev, isPlaying: false, currentTime: elapsed }));
  }, [stopSources]);

  const seek = useCallback(
    (time: number) => {
      const duration = vocalsBufferRef.current?.duration ?? 0;
      const clamped = Math.max(0, Math.min(time, duration));
      startOffsetRef.current = clamped;

      if (isPlayingRef.current) {
        startPlayback(clamped);
      } else {
        setState((prev) => ({ ...prev, currentTime: clamped }));
      }
    },
    [startPlayback]
  );

  const setVocalsVolume = useCallback((percent: number) => {
    const gain = percentToGain(percent);
    if (vocalsGainRef.current) {
      vocalsGainRef.current.gain.value = gain;
    }
    setState((prev) => ({ ...prev, vocalsVolume: percent }));
  }, []);

  const setMusicVolume = useCallback((percent: number) => {
    const gain = percentToGain(percent);
    if (musicGainRef.current) {
      musicGainRef.current.gain.value = gain;
    }
    setState((prev) => ({ ...prev, musicVolume: percent }));
  }, []);

  const controls: AudioMixerControls = {
    play,
    pause,
    seek,
    setVocalsVolume,
    setMusicVolume,
  };

  return [state, controls];
}
