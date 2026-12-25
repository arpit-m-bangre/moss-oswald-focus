import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SOUND_PRESETS,
  SoundEngine,
  createSoundEngine,
} from '../audio/soundEngine';
import { useSoundMixer } from '../hooks/useSoundMixer';
import type { SoundLevels } from '../types';

function createMockAudioParam() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}

function createMockAudioContextClass() {
  const instances: MockAudioContext[] = [];

  class MockAudioContext {
    state: AudioContextState = 'suspended';
    sampleRate = 44_100;
    currentTime = 1.5;
    destination = {};
    resumeCalls = 0;
    suspendCalls = 0;
    closeCalls = 0;
    gains: Array<{ gain: ReturnType<typeof createMockAudioParam>; disconnect: ReturnType<typeof vi.fn>; connect: ReturnType<typeof vi.fn> }> = [];
    bufferSources: Array<{
      buffer: unknown;
      loop: boolean;
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
    }> = [];
    oscillators: Array<{
      type: OscillatorType;
      frequency: ReturnType<typeof createMockAudioParam>;
      onended: (() => void) | null;
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
    }> = [];
    filters: Array<{
      type: BiquadFilterType;
      frequency: ReturnType<typeof createMockAudioParam>;
      Q: ReturnType<typeof createMockAudioParam>;
      connect: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
    }> = [];

    constructor() {
      instances.push(this);
    }

    createGain() {
      const node = {
        gain: createMockAudioParam(),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      this.gains.push(node);
      return node;
    }

    createBuffer(_channels: number, length: number, _sampleRate: number) {
      const channelData = new Float32Array(length);
      return {
        getChannelData: () => channelData,
      };
    }

    createBufferSource() {
      const node = {
        buffer: null as unknown,
        loop: false,
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      this.bufferSources.push(node);
      return node;
    }

    createBiquadFilter() {
      const node = {
        type: 'lowpass' as BiquadFilterType,
        frequency: createMockAudioParam(),
        Q: createMockAudioParam(),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      this.filters.push(node);
      return node;
    }

    createOscillator() {
      const node = {
        type: 'sine' as OscillatorType,
        frequency: createMockAudioParam(),
        onended: null as (() => void) | null,
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      this.oscillators.push(node);
      return node;
    }

    async resume() {
      this.resumeCalls += 1;
      this.state = 'running';
    }

    async suspend() {
      this.suspendCalls += 1;
      this.state = 'suspended';
    }

    async close() {
      this.closeCalls += 1;
      this.state = 'closed';
    }
  }

  return { MockAudioContext, instances };
}

const originalAudioContext = (window as unknown as Record<string, unknown>).AudioContext;
const originalWebkitAudioContext = (window as unknown as Record<string, unknown>).webkitAudioContext;

afterEach(() => {
  if (originalAudioContext === undefined) {
    delete (window as unknown as Record<string, unknown>).AudioContext;
  } else {
    (window as unknown as Record<string, unknown>).AudioContext = originalAudioContext;
  }
  if (originalWebkitAudioContext === undefined) {
    delete (window as unknown as Record<string, unknown>).webkitAudioContext;
  } else {
    (window as unknown as Record<string, unknown>).webkitAudioContext = originalWebkitAudioContext;
  }
});

describe('soundEngine', () => {
  it('acts as a safe no-op when AudioContext is unavailable (jsdom)', async () => {
    delete (window as unknown as Record<string, unknown>).AudioContext;
    delete (window as unknown as Record<string, unknown>).webkitAudioContext;

    const engine = createSoundEngine();
    expect(engine.isSupported).toBe(false);
    expect(engine.isUnlocked).toBe(false);
    expect(await engine.unlock()).toBe(false);

    expect(() => engine.setChannel('rain', 0.8)).not.toThrow();
    expect(() => engine.toggleMute()).not.toThrow();
    expect(() => engine.applyPreset('calm-rain')).not.toThrow();
    expect(() => engine.playChime('complete')).not.toThrow();
    expect(() => engine.playChime('breath')).not.toThrow();
    await expect(engine.suspend()).resolves.toBeUndefined();
    await expect(engine.resume()).resolves.toBeUndefined();
    expect(() => engine.dispose()).not.toThrow();
  });

  it('clamps levels to [0, 1], remembers levels across mute/unmute, and exposes presets', () => {
    const engine = new SoundEngine({ rain: 0.4, brown: 0.3, wind: 0.2, muted: false });

    expect(engine.setChannel('rain', 1.8).rain).toBe(1);
    expect(engine.setChannel('brown', -0.5).brown).toBe(0);
    expect(engine.setChannel('wind', Number.NaN).wind).toBe(0);

    engine.setChannel('rain', 0.6);
    engine.setChannel('brown', 0.35);
    engine.setChannel('wind', 0.25);

    const muted = engine.setMuted(true);
    expect(muted).toEqual({ rain: 0.6, brown: 0.35, wind: 0.25, muted: true });

    const unmuted = engine.toggleMute();
    expect(unmuted).toEqual({ rain: 0.6, brown: 0.35, wind: 0.25, muted: false });

    expect(SOUND_PRESETS.map((p) => p.name)).toEqual([
      'Calm Rain',
      'Deep Brown',
      'Quiet Forest',
    ]);

    const presetLevels = engine.applyPreset('deep-brown');
    expect(presetLevels.brown).toBeGreaterThan(presetLevels.rain);
    expect(presetLevels.muted).toBe(false);
  });

  it('lazily creates AudioContext on unlock, ramps smoothly, plays chimes, and disposes cleanly', async () => {
    const { MockAudioContext, instances } = createMockAudioContextClass();
    (window as unknown as Record<string, unknown>).AudioContext = MockAudioContext;

    const engine = new SoundEngine({ rain: 0.5, brown: 0.2, wind: 0.1, muted: false });
    expect(engine.isSupported).toBe(true);
    // Must not auto-create before user gesture
    expect(instances.length).toBe(0);

    engine.setChannel('rain', 0.7);
    expect(instances.length).toBe(0);

    const unlocked = await engine.unlock();
    expect(unlocked).toBe(true);
    expect(instances.length).toBe(1);

    const ctx = instances[0];
    expect(ctx.resumeCalls).toBe(1);
    // Rain (pink + shimmer), brown, wind => 4 noise buffer sources + 1 wind LFO oscillator
    expect(ctx.bufferSources.length).toBe(4);
    expect(ctx.oscillators.length).toBe(1);

    // Smooth setTargetAtTime ramping on channel and mute updates
    engine.setChannel('brown', 0.6);
    engine.setMuted(true);
    const setTargetCalls = ctx.gains.reduce(
      (sum, g) => sum + g.gain.setTargetAtTime.mock.calls.length,
      0,
    );
    expect(setTargetCalls).toBeGreaterThan(0);

    // Muted chime should be skipped
    const oscBeforeMutedChime = ctx.oscillators.length;
    engine.playChime('complete');
    expect(ctx.oscillators.length).toBe(oscBeforeMutedChime);

    // Unmuted chimes spawn soft harmonic oscillators
    engine.setMuted(false);
    engine.playChime('complete');
    expect(ctx.oscillators.length).toBe(oscBeforeMutedChime + 3);
    engine.playChime('breath');
    expect(ctx.oscillators.length).toBe(oscBeforeMutedChime + 5);

    await engine.suspend();
    expect(ctx.suspendCalls).toBe(1);
    expect(engine.isUnlocked).toBe(false);

    await engine.resume();
    expect(ctx.resumeCalls).toBe(2);
    expect(engine.isUnlocked).toBe(true);

    engine.dispose();
    expect(ctx.closeCalls).toBe(1);
    for (const src of ctx.bufferSources) {
      expect(src.stop).toHaveBeenCalledTimes(1);
      expect(src.disconnect).toHaveBeenCalled();
    }
    // Second dispose is a safe no-op
    expect(() => engine.dispose()).not.toThrow();
  });

  it('connects sliders, mute, presets, and persistence callback via useSoundMixer', () => {
    delete (window as unknown as Record<string, unknown>).AudioContext;
    delete (window as unknown as Record<string, unknown>).webkitAudioContext;

    const engine = createSoundEngine();
    let current: SoundLevels = { rain: 0.4, brown: 0.2, wind: 0.1, muted: false };
    const onLevelsChange = vi.fn((next: SoundLevels) => {
      current = next;
    });

    const { result, rerender } = renderHook(
      ({ levels }: { levels: SoundLevels }) =>
        useSoundMixer({ levels, onLevelsChange, engine }),
      { initialProps: { levels: current } },
    );

    act(() => {
      result.current.setChannel('rain', 0.8);
    });
    expect(onLevelsChange).toHaveBeenLastCalledWith({
      rain: 0.8,
      brown: 0.2,
      wind: 0.1,
      muted: false,
    });
    rerender({ levels: current });

    act(() => {
      result.current.toggleMute();
    });
    expect(onLevelsChange).toHaveBeenLastCalledWith({
      rain: 0.8,
      brown: 0.2,
      wind: 0.1,
      muted: true,
    });
    rerender({ levels: current });

    act(() => {
      result.current.applyPreset('quiet-forest');
    });
    const forest = SOUND_PRESETS.find((p) => p.id === 'quiet-forest')!;
    expect(onLevelsChange).toHaveBeenLastCalledWith({ ...forest.levels, muted: false });
    rerender({ levels: current });
    expect(result.current.activePresetId).toBe('quiet-forest');
  });
});
