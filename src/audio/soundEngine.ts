import { DEFAULT_SOUND_LEVELS } from '../constants';
import type { SoundLevels } from '../types';

export type SoundChannel = 'rain' | 'brown' | 'wind';
export type ChimeKind = 'complete' | 'breath';
export type SoundPresetId = 'calm-rain' | 'deep-brown' | 'quiet-forest';

export interface SoundPreset {
  id: SoundPresetId;
  name: string;
  description: string;
  levels: SoundLevels;
}

export const SOUND_PRESETS: readonly SoundPreset[] = [
  {
    id: 'calm-rain',
    name: 'Calm Rain',
    description: 'Soft rainfall with a whisper of breeze',
    levels: {
      rain: 0.7,
      brown: 0.15,
      wind: 0.15,
      muted: false,
    },
  },
  {
    id: 'deep-brown',
    name: 'Deep Brown',
    description: 'Warm low rumble to quiet racing thoughts',
    levels: {
      rain: 0.1,
      brown: 0.75,
      wind: 0.1,
      muted: false,
    },
  },
  {
    id: 'quiet-forest',
    name: 'Quiet Forest',
    description: 'Gentle wind through leaves and light mist',
    levels: {
      rain: 0.25,
      brown: 0.1,
      wind: 0.65,
      muted: false,
    },
  },
];

type AudioContextConstructor = typeof AudioContext;

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: AudioContextConstructor;
}

interface ChannelGraph {
  gain: GainNode;
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
}

const GAIN_TIME_CONSTANT_SEC = 0.08;
const MUTE_TIME_CONSTANT_SEC = 0.06;
const MASTER_DEFAULT_GAIN = 0.9;
const LOOP_DURATION_SEC = 4;

// Gentle per-channel calibration so 100% never clips or feels harsh.
const CHANNEL_HEADROOM: Record<SoundChannel, number> = {
  rain: 0.55,
  brown: 0.65,
  wind: 0.6,
};

function clampLevel(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function normalizeLevels(levels: Partial<SoundLevels>): SoundLevels {
  return {
    rain: clampLevel(levels.rain ?? 0),
    brown: clampLevel(levels.brown ?? 0),
    wind: clampLevel(levels.wind ?? 0),
    muted: Boolean(levels.muted),
  };
}

function resolveAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  if (typeof window.AudioContext === 'function') {
    return window.AudioContext;
  }
  const win = window as WindowWithWebkitAudio;
  if (typeof win.webkitAudioContext === 'function') {
    return win.webkitAudioContext;
  }
  return null;
}

/**
 * Generates a seamlessly loopable white noise buffer.
 */
function createWhiteNoiseBuffer(
  ctx: AudioContext,
  durationSec: number,
): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Generates a Paul Kellet pink noise buffer with a short boundary crossfade
 * so looping produces zero audible clicks.
 */
function createPinkNoiseBuffer(
  ctx: AudioContext,
  durationSec: number,
): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const fadeSamples = Math.min(2048, Math.floor(length * 0.05));
  const totalLength = length + fadeSamples;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const overflow = new Float32Array(fadeSamples);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < totalLength; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
    b6 = white * 0.115926;

    if (i < length) {
      data[i] = sample;
    } else {
      overflow[i - length] = sample;
    }
  }

  blendLoopTail(data, overflow);
  return buffer;
}

/**
 * Generates warm deep integrated brown noise with a seamless loop crossfade.
 */
function createBrownNoiseBuffer(
  ctx: AudioContext,
  durationSec: number,
): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const fadeSamples = Math.min(2048, Math.floor(length * 0.05));
  const totalLength = length + fadeSamples;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const overflow = new Float32Array(fadeSamples);

  let lastOut = 0;
  let maxAbs = 0;
  for (let i = 0; i < totalLength; i += 1) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.02 * white) / 1.02;
    const abs = Math.abs(lastOut);
    if (abs > maxAbs) maxAbs = abs;

    if (i < length) {
      data[i] = lastOut;
    } else {
      overflow[i - length] = lastOut;
    }
  }

  const norm = maxAbs > 0 ? 0.55 / maxAbs : 1;
  for (let i = 0; i < length; i += 1) {
    data[i] *= norm;
  }
  for (let i = 0; i < fadeSamples; i += 1) {
    overflow[i] *= norm;
  }

  blendLoopTail(data, overflow);
  return buffer;
}

function blendLoopTail(data: Float32Array, overflow: Float32Array): void {
  const fadeSamples = overflow.length;
  if (fadeSamples <= 0 || fadeSamples >= data.length) return;
  for (let i = 0; i < fadeSamples; i += 1) {
    const t = i / fadeSamples;
    data[i] = overflow[i] * (1 - t) + data[i] * t;
  }
}

function smoothSetGain(
  param: AudioParam,
  target: number,
  now: number,
  timeConstant = GAIN_TIME_CONSTANT_SEC,
): void {
  if (typeof param.cancelScheduledValues === 'function') {
    param.cancelScheduledValues(now);
  }
  if (typeof param.setTargetAtTime === 'function') {
    param.setTargetAtTime(target, now, timeConstant);
  } else {
    param.value = target;
  }
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels: Partial<Record<SoundChannel, ChannelGraph>> = {};
  private levels: SoundLevels;
  private initialized = false;
  private disposed = false;

  constructor(initialLevels: SoundLevels = DEFAULT_SOUND_LEVELS) {
    this.levels = normalizeLevels(initialLevels);
  }

  get isSupported(): boolean {
    return resolveAudioContextConstructor() !== null;
  }

  get isUnlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  getLevels(): SoundLevels {
    return { ...this.levels };
  }

  /**
   * Lazily creates the AudioContext and procedural ambient graph, and resumes
   * suspended/interrupted states on user gesture (Android WebView / Safari).
   */
  async unlock(): Promise<boolean> {
    if (this.disposed) {
      this.disposed = false;
    }

    const Ctor = resolveAudioContextConstructor();
    if (!Ctor) return false;

    try {
      if (!this.ctx) {
        this.ctx = new Ctor();
      }
      if (!this.initialized) {
        this.buildGraph(this.ctx);
        this.initialized = true;
      }
      if (this.ctx.state !== 'running' && typeof this.ctx.resume === 'function') {
        await this.ctx.resume();
      }
      this.syncAllGains();
      return this.ctx.state === 'running';
    } catch {
      return false;
    }
  }

  setLevels(next: SoundLevels): void {
    this.levels = normalizeLevels(next);
    this.syncAllGains();
  }

  setChannel(channel: SoundChannel, value: number): SoundLevels {
    const clamped = clampLevel(value);
    this.levels = {
      ...this.levels,
      [channel]: clamped,
    };
    this.syncChannelGain(channel);
    return this.getLevels();
  }

  setMuted(muted: boolean): SoundLevels {
    this.levels = {
      ...this.levels,
      muted: Boolean(muted),
    };
    this.syncMasterGain();
    return this.getLevels();
  }

  toggleMute(): SoundLevels {
    return this.setMuted(!this.levels.muted);
  }

  applyPreset(presetId: SoundPresetId): SoundLevels {
    const preset = SOUND_PRESETS.find((item) => item.id === presetId);
    if (!preset) return this.getLevels();
    this.setLevels({ ...preset.levels, muted: false });
    return this.getLevels();
  }

  async suspend(): Promise<void> {
    if (!this.ctx || this.disposed) return;
    try {
      if (this.ctx.state === 'running' && typeof this.ctx.suspend === 'function') {
        await this.ctx.suspend();
      }
    } catch {
      // Safe no-op when WebView refuses suspend.
    }
  }

  async resume(): Promise<void> {
    if (!this.ctx || this.disposed) return;
    try {
      if (this.ctx.state !== 'running' && typeof this.ctx.resume === 'function') {
        await this.ctx.resume();
      }
      this.syncAllGains();
    } catch {
      // Safe no-op if gesture is required before resume.
    }
  }

  /**
   * Plays a soft warm singing-bowl chime without harsh transients.
   * Safe no-op if muted, unavailable, or AudioContext cannot run.
   */
  playChime(kind: ChimeKind = 'complete'): void {
    if (this.disposed || this.levels.muted) return;
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') {
      return;
    }

    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const chimeBus = ctx.createGain();
      chimeBus.gain.setValueAtTime(0.0001, now);
      chimeBus.connect(this.masterGain);

      const partials =
        kind === 'complete'
          ? [
              { freq: 396, type: 'sine' as OscillatorType, gain: 0.22, decay: 2.8 },
              { freq: 594, type: 'triangle' as OscillatorType, gain: 0.08, decay: 2.1 },
              { freq: 792, type: 'sine' as OscillatorType, gain: 0.05, decay: 1.5 },
            ]
          : [
              { freq: 329.63, type: 'sine' as OscillatorType, gain: 0.14, decay: 1.35 },
              { freq: 494.44, type: 'triangle' as OscillatorType, gain: 0.04, decay: 0.9 },
            ];

      const maxDecay = partials.reduce((acc, p) => Math.max(acc, p.decay), 0);
      chimeBus.gain.linearRampToValueAtTime(1, now + 0.045);
      chimeBus.gain.exponentialRampToValueAtTime(0.0001, now + maxDecay + 0.15);

      const activeOscs: OscillatorNode[] = [];
      const activeGains: GainNode[] = [];

      for (const partial of partials) {
        const osc = ctx.createOscillator();
        const partialGain = ctx.createGain();

        osc.type = partial.type;
        osc.frequency.setValueAtTime(partial.freq, now);

        partialGain.gain.setValueAtTime(partial.gain, now);
        partialGain.gain.exponentialRampToValueAtTime(0.0001, now + partial.decay);

        osc.connect(partialGain);
        partialGain.connect(chimeBus);

        osc.start(now);
        osc.stop(now + partial.decay + 0.2);

        activeOscs.push(osc);
        activeGains.push(partialGain);
      }

      const lastOsc = activeOscs[activeOscs.length - 1];
      if (lastOsc) {
        lastOsc.onended = () => {
          for (const g of activeGains) {
            try {
              g.disconnect();
            } catch {
              // Ignore already disconnected node.
            }
          }
          try {
            chimeBus.disconnect();
          } catch {
            // Ignore already disconnected node.
          }
        };
      }
    } catch {
      // Safe no-op on restricted audio contexts.
    }
  }

  /**
   * Stops all sources, disconnects every node, and closes the AudioContext.
   */
  dispose(): void {
    this.disposed = true;

    const channelKeys: SoundChannel[] = ['rain', 'brown', 'wind'];
    for (const key of channelKeys) {
      const graph = this.channels[key];
      if (!graph) continue;
      for (const source of graph.sources) {
        try {
          source.stop();
        } catch {
          // Source may not have started or already stopped.
        }
        try {
          source.disconnect();
        } catch {
          // Ignore disconnect errors during cleanup.
        }
      }
      for (const node of graph.nodes) {
        try {
          node.disconnect();
        } catch {
          // Ignore disconnect errors during cleanup.
        }
      }
      try {
        graph.gain.disconnect();
      } catch {
        // Ignore disconnect errors during cleanup.
      }
    }
    this.channels = {};

    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore disconnect errors during cleanup.
      }
      this.masterGain = null;
    }

    if (this.ctx) {
      const contextToClose = this.ctx;
      this.ctx = null;
      this.initialized = false;
      try {
        if (typeof contextToClose.close === 'function' && contextToClose.state !== 'closed') {
          void contextToClose.close().catch(() => {
            // Ignore close rejection on torn-down WebViews.
          });
        }
      } catch {
        // Ignore synchronous close errors.
      }
    } else {
      this.initialized = false;
    }
  }

  private buildGraph(ctx: AudioContext): void {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(
      this.levels.muted ? 0 : MASTER_DEFAULT_GAIN,
      ctx.currentTime,
    );
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    this.channels.rain = this.buildRainChannel(ctx, masterGain);
    this.channels.brown = this.buildBrownChannel(ctx, masterGain);
    this.channels.wind = this.buildWindChannel(ctx, masterGain);
  }

  /**
   * Soft Rain: filtered pink noise bed + gentle high-frequency shimmer layer.
   */
  private buildRainChannel(ctx: AudioContext, dest: AudioNode): ChannelGraph {
    const channelGain = ctx.createGain();
    channelGain.gain.setValueAtTime(
      this.levels.rain * CHANNEL_HEADROOM.rain,
      ctx.currentTime,
    );
    channelGain.connect(dest);

    // Warm rainfall body from pink noise.
    const pinkSource = ctx.createBufferSource();
    pinkSource.buffer = createPinkNoiseBuffer(ctx, LOOP_DURATION_SEC);
    pinkSource.loop = true;

    const rainBodyFilter = ctx.createBiquadFilter();
    rainBodyFilter.type = 'lowpass';
    rainBodyFilter.frequency.setValueAtTime(1700, ctx.currentTime);
    rainBodyFilter.Q.setValueAtTime(0.6, ctx.currentTime);

    const rainBodyGain = ctx.createGain();
    rainBodyGain.gain.setValueAtTime(0.85, ctx.currentTime);

    pinkSource.connect(rainBodyFilter);
    rainBodyFilter.connect(rainBodyGain);
    rainBodyGain.connect(channelGain);

    // Gentle high-frequency drizzle shimmer.
    const shimmerSource = ctx.createBufferSource();
    shimmerSource.buffer = createWhiteNoiseBuffer(ctx, LOOP_DURATION_SEC);
    shimmerSource.loop = true;

    const shimmerFilter = ctx.createBiquadFilter();
    shimmerFilter.type = 'bandpass';
    shimmerFilter.frequency.setValueAtTime(4200, ctx.currentTime);
    shimmerFilter.Q.setValueAtTime(0.9, ctx.currentTime);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.06, ctx.currentTime);

    shimmerSource.connect(shimmerFilter);
    shimmerFilter.connect(shimmerGain);
    shimmerGain.connect(channelGain);

    pinkSource.start();
    shimmerSource.start();

    return {
      gain: channelGain,
      sources: [pinkSource, shimmerSource],
      nodes: [rainBodyFilter, rainBodyGain, shimmerFilter, shimmerGain],
    };
  }

  /**
   * Brown Noise: deep integrated noise gently low-passed for zero harshness.
   */
  private buildBrownChannel(ctx: AudioContext, dest: AudioNode): ChannelGraph {
    const channelGain = ctx.createGain();
    channelGain.gain.setValueAtTime(
      this.levels.brown * CHANNEL_HEADROOM.brown,
      ctx.currentTime,
    );
    channelGain.connect(dest);

    const brownSource = ctx.createBufferSource();
    brownSource.buffer = createBrownNoiseBuffer(ctx, LOOP_DURATION_SEC);
    brownSource.loop = true;

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(480, ctx.currentTime);
    warmthFilter.Q.setValueAtTime(0.5, ctx.currentTime);

    brownSource.connect(warmthFilter);
    warmthFilter.connect(channelGain);

    brownSource.start();

    return {
      gain: channelGain,
      sources: [brownSource],
      nodes: [warmthFilter],
    };
  }

  /**
   * Forest Wind: low-passed pink noise with slow organic LFO filter sweep.
   */
  private buildWindChannel(ctx: AudioContext, dest: AudioNode): ChannelGraph {
    const channelGain = ctx.createGain();
    channelGain.gain.setValueAtTime(
      this.levels.wind * CHANNEL_HEADROOM.wind,
      ctx.currentTime,
    );
    channelGain.connect(dest);

    const windSource = ctx.createBufferSource();
    windSource.buffer = createPinkNoiseBuffer(ctx, LOOP_DURATION_SEC);
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(360, ctx.currentTime);
    windFilter.Q.setValueAtTime(1.8, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, ctx.currentTime);

    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(210, ctx.currentTime);

    lfo.connect(lfoDepth);
    lfoDepth.connect(windFilter.frequency);

    windSource.connect(windFilter);
    windFilter.connect(channelGain);

    windSource.start();
    lfo.start();

    return {
      gain: channelGain,
      sources: [windSource, lfo],
      nodes: [windFilter, lfoDepth],
    };
  }

  private syncAllGains(): void {
    this.syncMasterGain();
    this.syncChannelGain('rain');
    this.syncChannelGain('brown');
    this.syncChannelGain('wind');
  }

  private syncMasterGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.levels.muted ? 0 : MASTER_DEFAULT_GAIN;
    smoothSetGain(
      this.masterGain.gain,
      target,
      this.ctx.currentTime,
      MUTE_TIME_CONSTANT_SEC,
    );
  }

  private syncChannelGain(channel: SoundChannel): void {
    if (!this.ctx) return;
    const graph = this.channels[channel];
    if (!graph) return;
    const target = this.levels[channel] * CHANNEL_HEADROOM[channel];
    smoothSetGain(
      graph.gain.gain,
      target,
      this.ctx.currentTime,
      GAIN_TIME_CONSTANT_SEC,
    );
  }
}

export function createSoundEngine(initialLevels?: SoundLevels): SoundEngine {
  return new SoundEngine(initialLevels);
}

export const soundEngine = new SoundEngine();
