import { memo, useEffect, useId, useMemo, type CSSProperties } from 'react';
import { CloudRain, Volume2, VolumeX, Waves, Wind, X } from 'lucide-react';
import {
  SOUND_PRESETS,
  type SoundChannel,
  type SoundPresetId,
} from '../audio/soundEngine';
import { useBackButton } from '../hooks/useBackButton';
import type { SoundLevels } from '../types';

export interface SoundMixerSheetProps {
  open: boolean;
  levels: SoundLevels;
  reducedMotion?: boolean;
  activePresetId?: SoundPresetId | null;
  onClose: () => void;
  onChangeChannel: (channel: SoundChannel, value: number) => void;
  onToggleMute: () => void;
  onSelectPreset: (presetId: SoundPresetId) => void;
}

interface ChannelMeta {
  id: SoundChannel;
  label: string;
  Icon: typeof CloudRain;
  fillVar: string;
}

const CHANNELS: readonly ChannelMeta[] = [
  {
    id: 'rain',
    label: 'Soft rain',
    Icon: CloudRain,
    fillVar: 'var(--accent-sky-fill)',
  },
  {
    id: 'brown',
    label: 'Brown noise',
    Icon: Waves,
    fillVar: 'var(--accent-sage)',
  },
  {
    id: 'wind',
    label: 'Forest wind',
    Icon: Wind,
    fillVar: 'var(--accent-sage)',
  },
];

function toPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.min(1, Math.max(0, value)) * 100);
}

function detectActivePresetId(levels: SoundLevels): SoundPresetId | null {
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

/**
 * Tactile Ambient Soundscape Mixer bottom sheet.
 * Thick >= 44px pill sliders, master mute pill, 3 calm mix presets, 100% offline.
 */
function SoundMixerSheetInner({
  open,
  levels,
  reducedMotion = false,
  activePresetId,
  onClose,
  onChangeChannel,
  onToggleMute,
  onSelectPreset,
}: SoundMixerSheetProps) {
  const titleId = useId();
  const baseId = useId();

  useBackButton(() => {
    onClose();
    return true;
  }, open);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const resolvedPresetId = useMemo(
    () => (activePresetId !== undefined ? activePresetId : detectActivePresetId(levels)),
    [activePresetId, levels],
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="presentation"
    >
      {/* Soft backdrop — tap to close */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 ${reducedMotion ? '' : 'animate-fade-in'}`}
        style={{
          backgroundColor: 'rgba(15, 21, 23, 0.36)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
      />

      {/* Rounded bottom sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[24px] border border-border-soft bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] shadow-soft sm:rounded-card ${
          reducedMotion ? '' : 'animate-sheet-in'
        }`}
      >
        {/* Drag handle */}
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-pill"
          style={{ backgroundColor: 'var(--border-strong)' }}
        />

        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2
              id={titleId}
              className="font-display text-[18px] font-semibold leading-tight text-ink"
            >
              Calm sounds
            </h2>
            <p className="mt-0.5 text-[12px] text-muted">
              Mix gentle layers to quiet racing thoughts.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sound mixer"
            className="flex h-11 w-11 min-h-touch min-w-touch shrink-0 items-center justify-center rounded-pill border border-border-soft text-muted transition-colors hover:text-ink active:scale-95"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Master mute pill */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={levels.muted}
            className={`inline-flex min-h-touch items-center gap-2 rounded-pill border px-4 text-[13px] font-semibold transition-[transform,background-color,border-color,color,box-shadow] active:scale-[0.98] ${
              levels.muted
                ? 'border-border-strong bg-gold text-on-gold shadow-pill'
                : 'border-border-soft bg-canvas text-ink'
            }`}
          >
            {levels.muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-sage-text" aria-hidden="true" />
            )}
            <span>{levels.muted ? 'Sound muted' : 'Mute all'}</span>
          </button>

          {levels.muted && (
            <span className="text-[12px] text-muted">
              Tap to unmute your mix
            </span>
          )}
        </div>

        {/* 3 thick tactile pill sliders */}
        <div className="flex flex-col gap-3">
          {CHANNELS.map(({ id, label, Icon, fillVar }) => {
            const inputId = `${baseId}-${id}`;
            const percent = toPercent(levels[id]);
            const sliderStyle = {
              '--slider-percent': `${percent}%`,
              '--slider-fill': fillVar,
            } as CSSProperties;

            return (
              <div
                key={id}
                className="rounded-inner border border-border-soft px-3.5 pt-2.5 pb-1"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={inputId}
                    className="inline-flex items-center gap-2 text-[14px] font-medium text-ink"
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-sage-text"
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </label>
                  <span className="timer-digits text-[13px] font-semibold text-muted">
                    {percent}%
                  </span>
                </div>

                <input
                  id={inputId}
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={percent}
                  aria-label={label}
                  aria-valuetext={`${percent}%`}
                  onChange={(event) => {
                    const nextPercent = Number(event.target.value);
                    onChangeChannel(id, nextPercent / 100);
                  }}
                  style={sliderStyle}
                  className={`moss-slider ${levels.muted ? 'moss-slider-muted' : ''}`}
                />
              </div>
            );
          })}
        </div>

        {/* Quick calm mix presets */}
        <div className="mt-5">
          <p className="mb-2 text-[13px] font-semibold text-muted">
            Calm mixes
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SOUND_PRESETS.map((preset) => {
              const isSelected = resolvedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  aria-pressed={isSelected}
                  className={`flex min-h-touch items-center justify-center rounded-pill border px-3 py-2 text-center text-[12px] font-semibold leading-tight transition-[transform,background-color,border-color,color,box-shadow] active:scale-[0.98] ${
                    isSelected
                      ? 'border-transparent bg-sage text-on-sage shadow-pill'
                      : 'border-border-soft bg-canvas text-ink hover:border-border-strong'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subtle offline trust caption */}
        <p className="mt-4 text-center text-[12px] text-muted">
          Works 100% offline
        </p>
      </div>
    </div>
  );
}

export const SoundMixerSheet = memo(SoundMixerSheetInner);
