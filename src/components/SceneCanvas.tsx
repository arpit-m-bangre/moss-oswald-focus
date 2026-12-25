import type { ReactNode } from 'react';
import type { ThemeMode } from '../types';
import {
  OswaldIllustration,
  type SceneVariant,
} from './OswaldIllustration';

export interface SceneCanvasProps {
  variant: SceneVariant;
  theme: ThemeMode;
  progress: number;
  reducedMotion?: boolean;
  aspectClassName?: string;
  rounded?: boolean;
  className?: string;
  alt?: string;
  children?: ReactNode;
}

interface FireflySpec {
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
}

const FIREFLIES: readonly FireflySpec[] = [
  { left: '18%', top: '58%', size: 6, delay: '0s', duration: '9.5s' },
  { left: '31%', top: '42%', size: 5, delay: '-2.8s', duration: '11s' },
  { left: '46%', top: '66%', size: 6, delay: '-5.2s', duration: '8.8s' },
  { left: '63%', top: '34%', size: 4, delay: '-1.6s', duration: '12.2s' },
  { left: '74%', top: '56%', size: 7, delay: '-3.9s', duration: '10.4s' },
  { left: '84%', top: '44%', size: 5, delay: '-6.5s', duration: '9.2s' },
];

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * GPU-only volumetric Fog-to-Clarity scene wrapper.
 * Strictly animates `transform` and `opacity` — zero WebGL, zero animated blur filters,
 * fixed aspect ratio (`CLS = 0`), and clean `reducedMotion` support.
 */
export function SceneCanvas({
  variant,
  theme,
  progress,
  reducedMotion = false,
  aspectClassName = 'aspect-[16/10]',
  rounded = true,
  className = '',
  alt,
  children,
}: SceneCanvasProps) {
  const isDark = theme === 'dark';
  const clarity = clampProgress(progress);
  const fogDensity = 1 - clarity;

  // Base clarity settle: gentle 1.035 -> 1.0 zoom only when motion is allowed
  const sceneScale = reducedMotion ? 1 : 1.035 - clarity * 0.035;

  // Fog banks part horizontally outward and fade gently as progress rises 0 -> 1
  const leftFogX = -clarity * 36;
  const rightFogX = clarity * 36;
  const leftFogOpacity = Math.max(0.03, fogDensity * (isDark ? 0.68 : 0.84));
  const rightFogOpacity = Math.max(0.03, fogDensity * (isDark ? 0.62 : 0.78));
  const lowMistOpacity = Math.max(0, fogDensity * (isDark ? 0.56 : 0.68));

  // Warmth blooms as fog clears
  const sunOpacity = Math.min(0.82, 0.14 + clarity * 0.62);
  const lanternOpacity = Math.min(0.88, 0.28 + clarity * 0.56);
  const fireflyOpacity = Math.min(0.95, 0.3 + clarity * 0.65);

  const fogColorStrong = isDark
    ? 'rgba(30, 44, 42, 0.86)'
    : 'rgba(244, 241, 234, 0.90)';
  const fogColorMid = isDark
    ? 'rgba(26, 40, 39, 0.52)'
    : 'rgba(232, 237, 230, 0.58)';
  const fogColorClear = isDark
    ? 'rgba(26, 40, 39, 0)'
    : 'rgba(244, 241, 234, 0)';

  return (
    <div
      className={`relative w-full overflow-hidden bg-surface ${
        rounded ? 'rounded-card border border-border-soft shadow-soft' : ''
      } ${aspectClassName} ${className}`}
      data-clarity={Math.round(clarity * 100)}
      data-theme={theme}
    >
      {/* Layer 1: Base soft-clay scene diorama (GPU transform scale settle) */}
      <div
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out"
        style={{
          transform: `scale(${sceneScale.toFixed(4)}) translate3d(0, 0, 0)`,
          willChange: reducedMotion ? 'auto' : 'transform',
        }}
      >
        <OswaldIllustration variant={variant} theme={theme} alt={alt} />
      </div>

      {/* Layer 2A: Bright Mode warming golden dawn sunbeams emerging behind Oswald */}
      {!isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
          style={{ opacity: sunOpacity }}
        >
          <div
            className={`absolute inset-0 ${
              reducedMotion ? '' : 'animate-sunbeam-bloom'
            }`}
            style={{
              background:
                'radial-gradient(ellipse 68% 62% at 72% 18%, rgba(250, 236, 192, 0.68) 0%, rgba(235, 216, 168, 0.28) 42%, rgba(235, 216, 168, 0) 76%)',
            }}
          />
          <div
            className="absolute -top-1/4 right-0 h-[140%] w-[75%]"
            style={{
              transform: 'rotate(-22deg) translate3d(8%, 0, 0)',
              background:
                'linear-gradient(90deg, rgba(250, 238, 198, 0) 0%, rgba(250, 238, 198, 0.30) 28%, rgba(250, 238, 198, 0.08) 48%, rgba(235, 216, 168, 0.24) 68%, rgba(235, 216, 168, 0) 100%)',
            }}
          />
        </div>
      )}

      {/* Layer 2B: Dark Mode glowing amber lantern warmth + gentle fireflies */}
      {isDark && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="absolute inset-0 transition-opacity duration-700 ease-out"
            style={{ opacity: lanternOpacity }}
          >
            <div
              className={`absolute inset-0 ${
                reducedMotion ? '' : 'animate-lantern-warmth'
              }`}
              style={{
                background:
                  variant === 'focus'
                    ? 'radial-gradient(ellipse 48% 52% at 32% 68%, rgba(242, 196, 110, 0.44) 0%, rgba(232, 190, 122, 0.16) 44%, rgba(232, 190, 122, 0) 78%)'
                    : 'radial-gradient(ellipse 52% 46% at 72% 22%, rgba(242, 229, 186, 0.24) 0%, rgba(139, 168, 142, 0.08) 52%, rgba(15, 21, 23, 0) 80%)',
              }}
            />
          </div>

          {/* Gently drifting warm amber fireflies */}
          <div
            className="absolute inset-0 transition-opacity duration-700 ease-out"
            style={{ opacity: fireflyOpacity }}
          >
            {FIREFLIES.map((dot, idx) => (
              <span
                key={idx}
                className={`absolute rounded-full ${
                  reducedMotion ? '' : 'animate-firefly-float'
                }`}
                style={{
                  left: dot.left,
                  top: dot.top,
                  width: `${dot.size}px`,
                  height: `${dot.size}px`,
                  background:
                    'radial-gradient(circle, rgba(255, 245, 206, 0.96) 0%, rgba(232, 190, 122, 0.65) 45%, rgba(232, 190, 122, 0) 100%)',
                  animationDelay: dot.delay,
                  animationDuration: dot.duration,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Layer 3: GPU-only volumetric parting fog banks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Left parting mist bank */}
        <div
          className="absolute inset-y-0 -left-[15%] w-[85%] transition-[transform,opacity] duration-700 ease-out"
          style={{
            transform: `translate3d(${leftFogX.toFixed(2)}%, 0, 0)`,
            opacity: leftFogOpacity,
            willChange: reducedMotion ? 'auto' : 'transform, opacity',
          }}
        >
          <div
            className={`h-full w-full ${reducedMotion ? '' : 'animate-fog-drift'}`}
            style={{
              background: `radial-gradient(ellipse 72% 68% at 32% 52%, ${fogColorStrong} 0%, ${fogColorMid} 48%, ${fogColorClear} 82%)`,
            }}
          />
        </div>

        {/* Right parting mist bank */}
        <div
          className="absolute inset-y-0 -right-[15%] w-[85%] transition-[transform,opacity] duration-700 ease-out"
          style={{
            transform: `translate3d(${rightFogX.toFixed(2)}%, 0, 0)`,
            opacity: rightFogOpacity,
            willChange: reducedMotion ? 'auto' : 'transform, opacity',
          }}
        >
          <div
            className={`h-full w-full ${
              reducedMotion ? '' : 'animate-fog-drift-slow'
            }`}
            style={{
              background: `radial-gradient(ellipse 70% 64% at 68% 48%, ${fogColorStrong} 0%, ${fogColorMid} 46%, ${fogColorClear} 82%)`,
            }}
          />
        </div>

        {/* Soft lower horizon mist settling away */}
        <div
          className="absolute inset-x-0 bottom-0 h-[44%] transition-opacity duration-700 ease-out"
          style={{
            opacity: lowMistOpacity,
            background: `linear-gradient(to top, ${fogColorStrong} 0%, ${fogColorMid} 45%, ${fogColorClear} 100%)`,
          }}
        />
      </div>

      {/* Subtle soft bottom-edge harmony scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
        style={{
          background: isDark
            ? 'linear-gradient(to top, rgba(15, 21, 23, 0.34), rgba(15, 21, 23, 0))'
            : 'linear-gradient(to top, rgba(236, 239, 233, 0.24), rgba(236, 239, 233, 0))',
        }}
      />

      {/* Optional foreground overlay slot (breath bubble, progress badge, floating card) */}
      {children ? <div className="relative z-10 h-full w-full">{children}</div> : null}
    </div>
  );
}
