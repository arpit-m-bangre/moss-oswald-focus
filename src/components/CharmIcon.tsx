import { memo, useId } from 'react';
import { CHARM_MAP } from '../constants';
import type { CharmId } from '../types';
import { sanitizeSvgId, useOptionalAsset } from './assetCache';

export interface CharmIconProps {
  id: CharmId;
  unlocked?: boolean;
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Drop-in slot path for future 3D `.webp` charm renders placed inside `public/assets/charms/`.
 */
export function getCharmAssetPath(id: CharmId): string {
  return `/assets/charms/${id}.webp`;
}

function CharmSvgArtwork({ id, uid }: { id: CharmId; uid: string }) {
  switch (id) {
    case 'bowler':
      return (
        <g>
          <defs>
            <radialGradient id={`${uid}-b-crown`} cx="36%" cy="26%" r="72%">
              <stop offset="0%" stopColor="#5C7283" />
              <stop offset="56%" stopColor="#344655" />
              <stop offset="100%" stopColor="#202E39" />
            </radialGradient>
            <linearGradient id={`${uid}-b-brim`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4C6070" />
              <stop offset="100%" stopColor="#1E2B35" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="48" rx="21" ry="5" fill="rgba(43,61,74,0.18)" />
          <path
            d="M8 39.5C8 35.5 18 33 32 33C46 33 56 35.5 56 39.5C56 44.5 45.5 47.8 32 47.8C18.5 47.8 8 44.5 8 39.5Z"
            fill={`url(#${uid}-b-brim)`}
          />
          <path
            d="M15 37.5C15 24 21.8 16 32 16C42.2 16 49 24 49 37.5C43.5 39.5 37.8 40.5 32 40.5C26.2 40.5 20.5 39.5 15 37.5Z"
            fill={`url(#${uid}-b-crown)`}
          />
          <path
            d="M15.2 34.4C20.5 36.2 26.2 37.1 32 37.1C37.8 37.1 43.5 36.2 48.8 34.4L49 37.6C43.5 39.6 37.8 40.6 32 40.6C26.2 40.6 20.5 39.6 15 37.6L15.2 34.4Z"
            fill="#23313C"
          />
          <path
            d="M21 30C21.8 23.6 25.5 19.6 30.8 19"
            stroke="#C7DCEB"
            strokeOpacity="0.48"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case 'leaf':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-leaf-a`} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#A9C797" />
              <stop offset="55%" stopColor="#72966D" />
              <stop offset="100%" stopColor="#4F7052" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="51" rx="16" ry="4.2" fill="rgba(43,61,74,0.16)" />
          {/* Curved stem */}
          <path
            d="M22 49C18 46 15 41 14 36"
            stroke="#6C8B67"
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Plump rounded leaf */}
          <path
            d="M18 44C14 27 28 11 49 12C51 32 37 48 18 44Z"
            fill={`url(#${uid}-leaf-a)`}
          />
          {/* Sunlit upper half highlight */}
          <path
            d="M23 36C22 25 31 17 43 16"
            stroke="#DCEBD0"
            strokeOpacity="0.55"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Soft cream veins */}
          <path
            d="M19 43Q32 30 45 16"
            stroke="#E7F0DE"
            strokeOpacity="0.65"
            strokeWidth="1.9"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M28 34L27 24M35 27L42 29"
            stroke="#E7F0DE"
            strokeOpacity="0.48"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      );

    case 'teacup':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-cup-g`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDFBF5" />
              <stop offset="65%" stopColor="#EDE8DC" />
              <stop offset="100%" stopColor="#D3CCC0" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="49" rx="22" ry="5" fill="rgba(43,61,74,0.16)" />
          {/* Saucer */}
          <ellipse cx="31" cy="45.5" rx="21" ry="6.2" fill="#CFC8B9" />
          <ellipse cx="31" cy="43.5" rx="20.5" ry="5.6" fill="#F8F4EC" />
          {/* Handle */}
          <path
            d="M44 27C53 26.5 54 37.5 43.5 39"
            stroke="#EDE8DC"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Cup body */}
          <path
            d="M16.5 26C16.5 39 21.5 44.5 31 44.5C40.5 44.5 45.5 39 45.5 26Z"
            fill={`url(#${uid}-cup-g)`}
          />
          {/* Rim & warm tea */}
          <ellipse cx="31" cy="26" rx="14.5" ry="4.6" fill="#FBF8F1" />
          <ellipse cx="31" cy="26" rx="11.6" ry="3.2" fill="#C88B56" />
          <ellipse cx="28" cy="25" rx="4" ry="1" fill="#F5E5C8" fillOpacity="0.6" />
          {/* Gentle steam curls */}
          <path
            d="M27 18C24 13 30 10 27 6"
            stroke="#CBD6D0"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M35 19C38 14 33 11 36 8"
            stroke="#CBD6D0"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case 'pup':
      return (
        <g>
          <defs>
            <radialGradient id={`${uid}-pup-g`} cx="36%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#EAC193" />
              <stop offset="60%" stopColor="#CC8E57" />
              <stop offset="100%" stopColor="#946033" />
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="49" rx="23" ry="5.5" fill="rgba(43,61,74,0.16)" />
          {/* Curled cozy body */}
          <path
            d="M11 39C12 24 28 19 42 24C54 29 56 41 48 46C40 50 13 50 11 39Z"
            fill={`url(#${uid}-pup-g)`}
          />
          {/* Tucked tail */}
          <path
            d="M47 39C53 38 56 42 50 46"
            stroke="#9C6638"
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Round resting head */}
          <ellipse cx="22" cy="31" rx="13.5" ry="11.5" fill={`url(#${uid}-pup-g)`} />
          {/* Snout */}
          <ellipse cx="11.5" cy="35.5" rx="7.6" ry="5.2" fill={`url(#${uid}-pup-g)`} />
          <ellipse cx="6.2" cy="35" rx="2.6" ry="2" fill="#2A353E" />
          {/* Peaceful sleepy eye */}
          <path
            d="M15 31.8C17 34.4 20 34.4 21.8 31.8"
            stroke="#2A353E"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Velvety floppy ear */}
          <path
            d="M27 22C33.5 21.5 39 29 37 38C35.5 43 28.5 42 27.2 36C26 30 23.5 24.5 27 22Z"
            fill="#A86E3E"
          />
          {/* Soft back sheen */}
          <path
            d="M35 25C41 25.5 46 28 49 32"
            stroke="#F2D4AD"
            strokeOpacity="0.6"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case 'lantern':
      return (
        <g>
          <defs>
            <radialGradient id={`${uid}-lan-glow`} cx="50%" cy="50%" r="54%">
              <stop offset="0%" stopColor="#FFF7D8" />
              <stop offset="56%" stopColor="#F2C269" />
              <stop offset="100%" stopColor="#CE8C3E" />
            </radialGradient>
            <radialGradient id={`${uid}-lan-halo`} cx="50%" cy="52%" r="52%">
              <stop offset="0%" stopColor="#F3C873" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F3C873" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="34" r="24" fill={`url(#${uid}-lan-halo)`} />
          <ellipse cx="32" cy="52" rx="16" ry="4.2" fill="rgba(43,61,74,0.16)" />
          {/* Handle */}
          <path
            d="M20 22C20 8 44 8 44 22"
            stroke="#45585F"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Cap */}
          <path d="M18 24C20 16 44 16 46 24C40 27 24 27 18 24Z" fill="#364950" />
          <ellipse cx="32" cy="18.5" rx="6" ry="2.8" fill="#4E656C" />
          {/* Glowing amber globe */}
          <path
            d="M22 25.5C17.5 34 19 42.5 23.5 46.5L40.5 46.5C45 42.5 46.5 34 42 25.5Z"
            fill={`url(#${uid}-lan-glow)`}
          />
          {/* Soft teardrop flame */}
          <path d="M32 31C29 35.5 29 41 32 42.5C35 41 35 35.5 32 31Z" fill="#FFFCEF" />
          {/* Metal ribs */}
          <line x1="21.5" y1="26" x2="23.5" y2="46" stroke="#2F4046" strokeWidth="1.8" />
          <line x1="42.5" y1="26" x2="40.5" y2="46" stroke="#2F4046" strokeWidth="1.8" />
          {/* Base */}
          <path d="M19 46.5C19 52 45 52 45 46.5C41 44 23 44 19 46.5Z" fill="#2B3A40" />
        </g>
      );

    case 'feather':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-fea`} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#DCE8F2" />
              <stop offset="48%" stopColor="#8DB3CC" />
              <stop offset="100%" stopColor="#5E83A0" />
            </linearGradient>
          </defs>
          <ellipse cx="33" cy="52" rx="15" ry="3.8" fill="rgba(43,61,74,0.14)" />
          {/* Soft curved feather plume */}
          <path
            d="M17 45C17 31 28 15 48 11C49 23 43 34 36 39L34 34L30 42C26 44.5 21.5 45.5 17 45Z"
            fill={`url(#${uid}-fea)`}
          />
          {/* Subtle upper sheen */}
          <path
            d="M23 36C25 27 32 19 42 15"
            stroke="#F4F8FB"
            strokeOpacity="0.62"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Delicate quill shaft */}
          <path
            d="M13 51Q28 33 45 14"
            stroke="#F2F6F8"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case 'sun':
      return (
        <g>
          <defs>
            <radialGradient id={`${uid}-sun-core`} cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#FDF6D8" />
              <stop offset="56%" stopColor="#F0D08A" />
              <stop offset="100%" stopColor="#D6A95F" />
            </radialGradient>
            <radialGradient id={`${uid}-sun-halo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EBD8A8" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#EBD8A8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="28" fill={`url(#${uid}-sun-halo)`} />
          {/* Chunky soft rounded clay rays */}
          <g stroke="#E9C77B" strokeWidth="4.6" strokeLinecap="round">
            <line x1="32" y1="9" x2="32" y2="13" />
            <line x1="32" y1="51" x2="32" y2="55" />
            <line x1="9" y1="32" x2="13" y2="32" />
            <line x1="51" y1="32" x2="55" y2="32" />
            <line x1="15.8" y1="15.8" x2="18.6" y2="18.6" />
            <line x1="45.4" y1="45.4" x2="48.2" y2="48.2" />
            <line x1="48.2" y1="15.8" x2="45.4" y2="18.6" />
            <line x1="18.6" y1="45.4" x2="15.8" y2="48.2" />
          </g>
          <circle cx="32" cy="32" r="14.5" fill={`url(#${uid}-sun-core)`} />
          <ellipse
            cx="27"
            cy="26"
            rx="4.5"
            ry="2.6"
            transform="rotate(-30 27 26)"
            fill="#FFFDF2"
            fillOpacity="0.65"
          />
        </g>
      );

    case 'pebble':
      return (
        <g>
          <defs>
            <radialGradient id={`${uid}-peb-1`} cx="36%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#9AB09F" />
              <stop offset="65%" stopColor="#6D8674" />
              <stop offset="100%" stopColor="#4F6656" />
            </radialGradient>
            <radialGradient id={`${uid}-peb-2`} cx="36%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#E6E1D4" />
              <stop offset="65%" stopColor="#C4BEB0" />
              <stop offset="100%" stopColor="#999488" />
            </radialGradient>
            <radialGradient id={`${uid}-peb-3`} cx="36%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#B8CCD9" />
              <stop offset="65%" stopColor="#7C9DB3" />
              <stop offset="100%" stopColor="#58758A" />
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="50" rx="22" ry="5" fill="rgba(43,61,74,0.16)" />
          {/* Bottom large moss pebble */}
          <ellipse cx="32" cy="43" rx="21" ry="8.5" fill={`url(#${uid}-peb-1)`} />
          {/* Middle oatmeal pebble */}
          <ellipse
            cx="31"
            cy="31"
            rx="15"
            ry="6.6"
            transform="rotate(-4 31 31)"
            fill={`url(#${uid}-peb-2)`}
          />
          {/* Top serene sky pebble */}
          <ellipse
            cx="33"
            cy="21"
            rx="9.5"
            ry="4.8"
            transform="rotate(5 33 21)"
            fill={`url(#${uid}-peb-3)`}
          />
          <ellipse
            cx="29"
            cy="19"
            rx="3.4"
            ry="1.2"
            transform="rotate(-12 29 19)"
            fill="#F4F8FB"
            fillOpacity="0.55"
          />
        </g>
      );
  }
}

/**
 * Collectible soft-clay charm icon with optional `.webp` drop-in slot.
 * Locked state renders as a gentle desaturated silhouette — zero harsh padlocks.
 */
function CharmIconInner({
  id,
  unlocked = true,
  size = 48,
  className = '',
  title,
}: CharmIconProps) {
  const uid = sanitizeSvgId(useId());
  const assetPath = getCharmAssetPath(id);
  const { status, onLoad, onError } = useOptionalAsset(assetPath);
  const label = title ?? CHARM_MAP[id]?.name ?? id;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center transition-[opacity,filter] duration-300 ${
        unlocked ? 'opacity-100' : 'opacity-40 grayscale'
      } ${className}`}
      style={{ width: size, height: size }}
      data-charm={id}
      data-unlocked={unlocked ? 'true' : 'false'}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className="block h-full w-full"
        role={status === 'loaded' ? undefined : 'img'}
        aria-label={
          status === 'loaded' ? undefined : unlocked ? label : `${label} (locked)`
        }
        aria-hidden={status === 'loaded' ? true : undefined}
      >
        <CharmSvgArtwork id={id} uid={uid} />
      </svg>

      {status !== 'missing' && (
        <img
          src={assetPath}
          alt={
            status === 'loaded'
              ? unlocked
                ? label
                : `${label} (locked)`
              : ''
          }
          aria-hidden={status === 'loaded' ? undefined : true}
          decoding="async"
          loading="lazy"
          onLoad={onLoad}
          onError={onError}
          className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </span>
  );
}

export const CharmIcon = memo(CharmIconInner);
