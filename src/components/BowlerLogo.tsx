import { useId } from 'react';
import type { ThemeMode } from '../types';
import { sanitizeSvgId } from './assetCache';

export interface BowlerLogoProps {
  size?: number;
  className?: string;
  theme?: ThemeMode;
  decorative?: boolean;
}

/**
 * Calm miniature 3D-shaded Oswald bowler hat brand mark matching the
 * floating header across all approved Morning Meadow & Midnight Park boards.
 */
export function BowlerLogo({
  size = 28,
  className = '',
  theme = 'light',
  decorative = true,
}: BowlerLogoProps) {
  const uid = sanitizeSvgId(useId());
  const isDark = theme === 'dark';

  const crownTop = isDark ? '#587183' : '#4E6576';
  const crownMid = isDark ? '#354957' : '#2E404E';
  const crownDeep = isDark ? '#21303B' : '#1E2D38';
  const brimTop = isDark ? '#465B6B' : '#3C505F';
  const brimEdge = isDark ? '#1D2932' : '#1C2933';
  const bandColor = isDark ? '#26343F' : '#22313C';
  const glintColor = isDark ? '#C5DAE8' : '#DAE8F2';
  const shadowColor = isDark ? 'rgba(6, 12, 16, 0.42)' : 'rgba(43, 61, 74, 0.2)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Oswald Focus bowler hat'}
    >
      <defs>
        <radialGradient
          id={`${uid}-crown`}
          cx="38%"
          cy="28%"
          r="68%"
          fx="34%"
          fy="24%"
        >
          <stop offset="0%" stopColor={crownTop} />
          <stop offset="56%" stopColor={crownMid} />
          <stop offset="100%" stopColor={crownDeep} />
        </radialGradient>

        <linearGradient id={`${uid}-brim`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={brimTop} />
          <stop offset="58%" stopColor={crownMid} />
          <stop offset="100%" stopColor={brimEdge} />
        </linearGradient>

        <linearGradient id={`${uid}-band`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={crownDeep} />
          <stop offset="50%" stopColor={bandColor} />
          <stop offset="100%" stopColor={crownDeep} />
        </linearGradient>

        <linearGradient id={`${uid}-glint`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={glintColor} stopOpacity="0.62" />
          <stop offset="100%" stopColor={glintColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft grounded shadow */}
      <ellipse cx="20" cy="30.5" rx="13.5" ry="3.2" fill={shadowColor} />

      {/* Outer softly curled brim */}
      <path
        d="M5.2 25.2C5.2 22.8 11.4 21.3 20 21.3C28.6 21.3 34.8 22.8 34.8 25.2C34.8 28.1 28.4 30.2 20 30.2C11.6 30.2 5.2 28.1 5.2 25.2Z"
        fill={`url(#${uid}-brim)`}
      />

      {/* Subtle inner brim rim highlight */}
      <path
        d="M6.8 24.7C9.1 26.8 14.2 27.9 20 27.9C25.8 27.9 30.9 26.8 33.2 24.7"
        stroke={glintColor}
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Rounded velvet-clay dome crown */}
      <path
        d="M9.6 24.1C9.6 15.8 13.7 10.6 20 10.6C26.3 10.6 30.4 15.8 30.4 24.1C27.2 25.3 23.7 25.9 20 25.9C16.3 25.9 12.8 25.3 9.6 24.1Z"
        fill={`url(#${uid}-crown)`}
      />

      {/* Hatband */}
      <path
        d="M9.7 22.2C12.9 23.3 16.4 23.8 20 23.8C23.6 23.8 27.1 23.3 30.3 22.2L30.4 24.2C27.2 25.4 23.7 26 20 26C16.3 26 12.8 25.4 9.6 24.2L9.7 22.2Z"
        fill={`url(#${uid}-band)`}
      />

      {/* Subtle crown top-left matte rim highlight */}
      <path
        d="M12.9 19.6C13.2 15.6 15.6 12.9 19.2 12.4"
        stroke={`url(#${uid}-glint)`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Tiny warm dusk dot sheen */}
      <ellipse
        cx="16.2"
        cy="14.9"
        rx="2.3"
        ry="1.2"
        transform="rotate(-24 16.2 14.9)"
        fill={glintColor}
        fillOpacity="0.34"
      />
    </svg>
  );
}
