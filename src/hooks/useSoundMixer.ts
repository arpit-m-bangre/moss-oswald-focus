import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  SOUND_PRESETS,
  soundEngine,
  type ChimeKind,
  type SoundChannel,
  type SoundEngine,
  type SoundPreset,
  type SoundPresetId,
} from '../audio/soundEngine';
import type { SoundLevels } from '../types';

export { SOUND_PRESETS };
export type { ChimeKind, SoundChannel, SoundPreset, SoundPresetId };

export interface UseSoundMixerOptions {
  levels: SoundLevels;
  onLevelsChange: (next: SoundLevels) => void;
  engine?: SoundEngine;
  disposeOnUnmount?: boolean;
}

export interface UseSoundMixerResult {
  levels: SoundLevels;
  presets: readonly SoundPreset[];
  activePresetId: SoundPresetId | null;
  isSupported: boolean;
  isUnlocked: boolean;
  setChannel: (channel: SoundChannel, value: number) => void;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
  applyPreset: (presetId: SoundPresetId) => void;
  unlock: () => Promise<boolean>;
  suspend: () => Promise<void>;
  resume: () => Promise<void>;
  playChime: (kind?: ChimeKind) => void;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function findMatchingPresetId(levels: SoundLevels): SoundPresetId | null {
  if (levels.muted) return null;
  const epsilon = 0.01;
  const match = SOUND_PRESETS.find(
    (preset) =>
      Math.abs(preset.levels.rain - levels.rain) <= epsilon &&
      Math.abs(preset.levels.brown - levels.brown) <= epsilon &&
      Math.abs(preset.levels.wind - levels.wind) <= epsilon,
  );
  return match ? match.id : null;
}

export function useSoundMixer({
  levels,
  onLevelsChange,
  engine = soundEngine,
  disposeOnUnmount = false,
}: UseSoundMixerOptions): UseSoundMixerResult {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(engine.isUnlocked);
  const levelsRef = useRef<SoundLevels>(levels);
  const onLevelsChangeRef = useRef(onLevelsChange);

  levelsRef.current = levels;
  onLevelsChangeRef.current = onLevelsChange;

  useEffect(() => {
    engine.setLevels(levels);
  }, [engine, levels]);

  useEffect(() => {
    return () => {
      if (disposeOnUnmount) {
        engine.dispose();
      }
    };
  }, [disposeOnUnmount, engine]);

  const unlock = useCallback(async (): Promise<boolean> => {
    const ok = await engine.unlock();
    setIsUnlocked(ok);
    return ok;
  }, [engine]);

  const setChannel = useCallback(
    (channel: SoundChannel, value: number) => {
      const clamped = clamp01(value);
      const next: SoundLevels = {
        ...levelsRef.current,
        [channel]: clamped,
      };
      levelsRef.current = next;
      engine.setLevels(next);
      if (!next.muted && clamped > 0 && !engine.isUnlocked) {
        void engine.unlock().then((ok) => {
          setIsUnlocked(ok);
        });
      }
      onLevelsChangeRef.current(next);
    },
    [engine],
  );

  const setMuted = useCallback(
    (muted: boolean) => {
      const next: SoundLevels = {
        ...levelsRef.current,
        muted: Boolean(muted),
      };
      levelsRef.current = next;
      engine.setLevels(next);
      if (!next.muted && !engine.isUnlocked) {
        void engine.unlock().then((ok) => {
          setIsUnlocked(ok);
        });
      }
      onLevelsChangeRef.current(next);
    },
    [engine],
  );

  const toggleMute = useCallback(() => {
    setMuted(!levelsRef.current.muted);
  }, [setMuted]);

  const applyPreset = useCallback(
    (presetId: SoundPresetId) => {
      const preset = SOUND_PRESETS.find((item) => item.id === presetId);
      if (!preset) return;
      const next: SoundLevels = {
        rain: preset.levels.rain,
        brown: preset.levels.brown,
        wind: preset.levels.wind,
        muted: false,
      };
      levelsRef.current = next;
      engine.setLevels(next);
      if (!engine.isUnlocked) {
        void engine.unlock().then((ok) => {
          setIsUnlocked(ok);
        });
      }
      onLevelsChangeRef.current(next);
    },
    [engine],
  );

  const suspend = useCallback(async (): Promise<void> => {
    await engine.suspend();
    setIsUnlocked(engine.isUnlocked);
  }, [engine]);

  const resume = useCallback(async (): Promise<void> => {
    await engine.resume();
    setIsUnlocked(engine.isUnlocked);
  }, [engine]);

  const playChime = useCallback(
    (kind: ChimeKind = 'complete') => {
      if (levelsRef.current.muted) return;
      if (engine.isUnlocked) {
        engine.playChime(kind);
        return;
      }
      void engine.unlock().then((ok) => {
        setIsUnlocked(ok);
        if (ok) engine.playChime(kind);
      });
    },
    [engine],
  );

  const activePresetId = useMemo(() => findMatchingPresetId(levels), [levels]);

  return {
    levels,
    presets: SOUND_PRESETS,
    activePresetId,
    isSupported: engine.isSupported,
    isUnlocked,
    setChannel,
    setMuted,
    toggleMute,
    applyPreset,
    unlock,
    suspend,
    resume,
    playChime,
  };
}
