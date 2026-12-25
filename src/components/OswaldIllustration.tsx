import { useId } from 'react';
import type { ThemeMode } from '../types';
import { sanitizeSvgId, useOptionalAsset } from './assetCache';

export type SceneVariant = 'setup' | 'focus' | 'breath';

export interface OswaldIllustrationProps {
  variant: SceneVariant;
  theme: ThemeMode;
  className?: string;
  alt?: string;
}

const DEFAULT_ALT: Record<SceneVariant, string> = {
  setup: 'Oswald the octopus and his dachshund puppy on a misty mossy hill',
  focus:
    'Oswald reading on a woven picnic blanket beside a steaming teacup and sleeping puppy',
  breath:
    'Oswald meditating peacefully under a rounded sage tree, blowing a gentle breath toward a floating leaf',
};

/**
 * Drop-in slot path for future 3D `.webp` scene renders placed inside `public/assets/scenes/`.
 */
export function getSceneAssetPath(
  variant: SceneVariant,
  theme: ThemeMode,
): string {
  return `/assets/scenes/scene-${variant}-${theme}.webp`;
}

interface Palette {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  sunCore: string;
  sunSoft: string;
  cloud: string;
  cloudShadow: string;
  farHill: string;
  midHill: string;
  nearHillTop: string;
  nearHillMid: string;
  nearHillDeep: string;
  pineLight: string;
  pineMid: string;
  pineDark: string;
  trunkLight: string;
  trunkDark: string;
  mossGlow: string;
  // Oswald matte-blue clay
  oswaldHi: string;
  oswaldMid: string;
  oswaldLow: string;
  oswaldDeep: string;
  oswaldDimple: string;
  cheek: string;
  eye: string;
  eyeGlint: string;
  // Bowler hat
  hatHi: string;
  hatMid: string;
  hatDeep: string;
  hatBand: string;
  hatRim: string;
  // Pup
  pupHi: string;
  pupMid: string;
  pupDeep: string;
  pupEar: string;
  pupNose: string;
  // Blanket / Book / Cup / Props
  blanketBase: string;
  blanketStripeA: string;
  blanketStripeB: string;
  blanketShade: string;
  cupBody: string;
  cupShade: string;
  teaColor: string;
  steam: string;
  bookCover: string;
  bookCoverDark: string;
  bookPage: string;
  bookPageShade: string;
  pebbleLight: string;
  pebbleDark: string;
  shadow: string;
  leafLight: string;
  leafDark: string;
  breathMist: string;
  flowerColors: readonly string[];
  lanternWarm: string;
  moonColor: string;
}

function getPalette(theme: ThemeMode): Palette {
  if (theme === 'dark') {
    return {
      skyTop: '#0E171D',
      skyMid: '#15242B',
      skyLow: '#203335',
      sunCore: '#F6EED3',
      sunSoft: '#8AA49E',
      cloud: '#283C42',
      cloudShadow: '#18272B',
      farHill: '#1A2B2E',
      midHill: '#203431',
      nearHillTop: '#31493B',
      nearHillMid: '#24382F',
      nearHillDeep: '#182722',
      pineLight: '#365043',
      pineMid: '#283E35',
      pineDark: '#1C2D27',
      trunkLight: '#55473E',
      trunkDark: '#362D28',
      mossGlow: '#4A6852',
      oswaldHi: '#8EB3CE',
      oswaldMid: '#648CA9',
      oswaldLow: '#44657E',
      oswaldDeep: '#30495C',
      oswaldDimple: '#9BB0BF',
      cheek: '#D89684',
      eye: '#1B2832',
      eyeGlint: '#EDF2F4',
      hatHi: '#4C5E6B',
      hatMid: '#31404C',
      hatDeep: '#1D2830',
      hatBand: '#232F38',
      hatRim: '#88A2B5',
      pupHi: '#DCA770',
      pupMid: '#B97E4C',
      pupDeep: '#7C502E',
      pupEar: '#935F36',
      pupNose: '#232C33',
      blanketBase: '#A89F8E',
      blanketStripeA: '#546658',
      blanketStripeB: '#667580',
      blanketShade: '#5A554A',
      cupBody: '#DFDCD2',
      cupShade: '#A9A59B',
      teaColor: '#B87E46',
      steam: '#E8ECE6',
      bookCover: '#58676A',
      bookCoverDark: '#364144',
      bookPage: '#EDE6D4',
      bookPageShade: '#C4BCAE',
      pebbleLight: '#5B6D6A',
      pebbleDark: '#374644',
      shadow: 'rgba(8, 13, 15, 0.46)',
      leafLight: '#97B892',
      leafDark: '#5A7E5E',
      breathMist: '#C8DDD5',
      flowerColors: ['#E8D6A2', '#9DB7C9', '#B9C4AE', '#D4B9B0'],
      lanternWarm: '#F5C974',
      moonColor: '#F6EED2',
    };
  }

  return {
    skyTop: '#EDEFE8',
    skyMid: '#E6ECE6',
    skyLow: '#DCE6DA',
    sunCore: '#FAF0CA',
    sunSoft: '#EBD8A8',
    cloud: '#F7F5EF',
    cloudShadow: '#DCE3DA',
    farHill: '#C8D6C8',
    midHill: '#B0C5AE',
    nearHillTop: '#9AB38B',
    nearHillMid: '#7D9B72',
    nearHillDeep: '#61805A',
    pineLight: '#85A37D',
    pineMid: '#688864',
    pineDark: '#4F6D4E',
    trunkLight: '#9E8068',
    trunkDark: '#745B47',
    mossGlow: '#C4D2A4',
    oswaldHi: '#A8CBE3',
    oswaldMid: '#79A2BF',
    oswaldLow: '#577E9C',
    oswaldDeep: '#42627C',
    oswaldDimple: '#C9D6DE',
    cheek: '#E6A797',
    eye: '#243542',
    eyeGlint: '#FFFFFF',
    hatHi: '#5A6D7C',
    hatMid: '#374856',
    hatDeep: '#22303B',
    hatBand: '#2A3945',
    hatRim: '#B9CFDF',
    pupHi: '#E8BE8E',
    pupMid: '#CC8E57',
    pupDeep: '#986336',
    pupEar: '#B07442',
    pupNose: '#2C3740',
    blanketBase: '#F2EAD8',
    blanketStripeA: '#7F9B82',
    blanketStripeB: '#89A4B6',
    blanketShade: '#C7BEA9',
    cupBody: '#FBF8F1',
    cupShade: '#D7D1C4',
    teaColor: '#C88B56',
    steam: '#FAF8F2',
    bookCover: '#A57E60',
    bookCoverDark: '#77563F',
    bookPage: '#FCF9F0',
    bookPageShade: '#DDD4C3',
    pebbleLight: '#C5C8BF',
    pebbleDark: '#8E958B',
    shadow: 'rgba(43, 61, 74, 0.16)',
    leafLight: '#9EC08F',
    leafDark: '#5E7E66',
    breathMist: '#FFFFFF',
    flowerColors: ['#F5E4A4', '#B7CFE0', '#E5C6BB', '#DCD2E5'],
    lanternWarm: '#EBD8A8',
    moonColor: '#F7EFD6',
  };
}

/**
 * Rounded puffy clay pine tree inspired by the approved Morning Meadow & Midnight Park boards.
 */
function ClayPine({
  x,
  y,
  scale = 1,
  uid,
  p,
  opacity = 1,
}: {
  x: number;
  y: number;
  scale?: number;
  uid: string;
  p: Palette;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <ellipse cx="0" cy="4" rx="24" ry="5.5" fill={p.shadow} />
      <rect x="-5.5" y="-22" width="11" height="27" rx="4.5" fill={`url(#${uid}-trunk)`} />
      {/* Bottom tier */}
      <path
        d="M-31 -16C-33 -26 -14 -45 0 -46C14 -45 33 -26 31 -16C29 -8 -29 -8 -31 -16Z"
        fill={`url(#${uid}-pine)`}
      />
      {/* Mid tier */}
      <path
        d="M-24 -36C-26 -45 -11 -64 0 -65C11 -64 26 -45 24 -36C22 -28 -22 -28 -24 -36Z"
        fill={`url(#${uid}-pine)`}
      />
      {/* Top puff */}
      <path
        d="M-16 -55C-18 -64 -7 -82 0 -83C7 -82 18 -64 16 -55C14 -48 -14 -48 -16 -55Z"
        fill={`url(#${uid}-pine)`}
      />
      {/* Soft top-left highlight arcs */}
      <path
        d="M-7 -68C-5 -73 -2 -77 1 -78"
        stroke={p.mossGlow}
        strokeOpacity="0.35"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M-14 -49C-11 -55 -6 -59 -2 -60"
        stroke={p.mossGlow}
        strokeOpacity="0.28"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Tiny soft wildflower sprig dot for meadow warmth.
 */
function Wildflower({
  x,
  y,
  color,
  size = 1,
  stemColor,
}: {
  x: number;
  y: number;
  color: string;
  size?: number;
  stemColor: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path
        d="M0 0C0 4 0.5 7 0.5 10"
        stroke={stemColor}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="-2.4" cy="-0.4" r="2.1" fill={color} />
      <circle cx="2.4" cy="-0.4" r="2.1" fill={color} />
      <circle cx="0" cy="-2.4" r="2.1" fill={color} />
      <circle cx="0" cy="1.8" r="2.1" fill={color} />
      <circle cx="0" cy="-0.2" r="1.5" fill="#F2D785" />
    </g>
  );
}

/**
 * Adorable soft-clay bowler hat perched on Oswald's head.
 */
function OswaldHat({
  uid,
  p,
  cx = 0,
  cy = -62,
  rotate = -5,
  scale = 1,
}: {
  uid: string;
  p: Palette;
  cx?: number;
  cy?: number;
  rotate?: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate}) scale(${scale})`}>
      {/* Soft shadow cast onto Oswald's forehead */}
      <ellipse cx="0" cy="11.5" rx="22" ry="5.5" fill={p.oswaldDeep} fillOpacity="0.3" />
      {/* Brim */}
      <path
        d="M-31 7.5C-31 1.5 -17.5 -2.5 0 -2.5C17.5 -2.5 31 1.5 31 7.5C31 14 17 17.5 0 17.5C-17 17.5 -31 14 -31 7.5Z"
        fill={`url(#${uid}-hat-brim)`}
      />
      {/* Brim subtle curled lip sheen */}
      <path
        d="M-26.5 6.8C-21.5 11.4 -11.5 13.8 0 13.8C11.5 13.8 21.5 11.4 26.5 6.8"
        stroke={p.hatRim}
        strokeOpacity="0.28"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      {/* Dome crown */}
      <path
        d="M-21.5 5C-21.5 -13.5 -13.2 -24 0 -24C13.2 -24 21.5 -13.5 21.5 5C14.8 7.6 7.5 8.8 0 8.8C-7.5 8.8 -14.8 7.6 -21.5 5Z"
        fill={`url(#${uid}-hat-crown)`}
      />
      {/* Band */}
      <path
        d="M-21.4 0.8C-14.6 3.3 -7.4 4.4 0 4.4C7.4 4.4 14.6 3.3 21.4 0.8L21.5 5.2C14.8 7.8 7.5 9 0 9C-7.5 9 -14.8 7.8 -21.5 5.2L-21.4 0.8Z"
        fill={p.hatBand}
      />
      {/* Matte velvet highlight */}
      <path
        d="M-13.5 -4.8C-12.5 -13.5 -7.5 -18.8 -1.5 -19.8"
        stroke={p.hatRim}
        strokeOpacity="0.4"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

/**
 * Shared soft-clay curled tentacles for Oswald's lower body.
 */
function OswaldTentacles({
  uid,
  p,
  variant,
}: {
  uid: string;
  p: Palette;
  variant: SceneVariant;
}) {
  return (
    <g>
      {/* Back left curl */}
      <path
        d="M-28 24C-46 28 -58 17 -54 7C-51 0 -41 2 -43 10C-44 15 -34 15 -26 12"
        fill={`url(#${uid}-oswald)`}
      />
      {/* Back right curl */}
      <path
        d="M28 24C46 28 59 18 55 8C52 1 42 3 44 11C45 16 34 16 26 13"
        fill={`url(#${uid}-oswald)`}
      />
      {/* Mid left resting curl */}
      <path
        d="M-22 28C-38 40 -54 44 -60 35C-64 29 -56 22 -49 27C-43 31 -32 25 -22 18"
        fill={`url(#${uid}-oswald)`}
      />
      {/* Mid right resting curl */}
      <path
        d="M22 28C38 40 54 44 60 35C64 29 56 22 49 27C43 31 32 25 22 18"
        fill={`url(#${uid}-oswald)`}
      />
      {/* Front left stubby clay arm */}
      {variant === 'setup' ? (
        <path
          d="M-12 24C-16 40 -29 48 -35 42C-40 37 -33 27 -24 23"
          fill={`url(#${uid}-oswald)`}
        />
      ) : (
        <path
          d="M-12 26C-15 41 -26 49 -34 45C-40 42 -36 33 -27 29"
          fill={`url(#${uid}-oswald)`}
        />
      )}
      {/* Front right stubby clay arm */}
      <path
        d="M12 26C15 41 26 49 34 45C40 42 36 33 27 29"
        fill={`url(#${uid}-oswald)`}
      />

      {/* Tiny soft lavender-grey suction dimples peeking out */}
      <circle cx="-48" cy="36" r="2.6" fill={p.oswaldDimple} fillOpacity="0.65" />
      <circle cx="-40" cy="39" r="2.2" fill={p.oswaldDimple} fillOpacity="0.6" />
      <circle cx="48" cy="36" r="2.6" fill={p.oswaldDimple} fillOpacity="0.65" />
      <circle cx="40" cy="39" r="2.2" fill={p.oswaldDimple} fillOpacity="0.6" />
      <circle cx="-26" cy="43" r="2.1" fill={p.oswaldDimple} fillOpacity="0.52" />
      <circle cx="26" cy="43" r="2.1" fill={p.oswaldDimple} fillOpacity="0.52" />
    </g>
  );
}

/**
 * Sweet tan dachshund puppy: curious standing pose (`setup`) or curled asleep (`focus` / `breath`).
 */
function DachshundPup({
  x,
  y,
  scale = 1,
  sleeping,
  uid,
  p,
}: {
  x: number;
  y: number;
  scale?: number;
  sleeping: boolean;
  uid: string;
  p: Palette;
}) {
  if (sleeping) {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* Ground shadow */}
        <ellipse cx="4" cy="22" rx="46" ry="11" fill={p.shadow} />
        {/* Curled sausage body */}
        <path
          d="M-32 10C-30 -12 -6 -20 18 -14C40 -9 48 6 42 16C35 26 -24 27 -32 10Z"
          fill={`url(#${uid}-pup)`}
        />
        {/* Tucked tail tip */}
        <path
          d="M35 8C44 5 49 12 41 18"
          stroke={p.pupDeep}
          strokeWidth="6.5"
          strokeLinecap="round"
          fill="none"
        />
        {/* Front little paws resting under chin */}
        <ellipse cx="-24" cy="18" rx="10" ry="5" fill={p.pupHi} />
        <ellipse cx="-14" cy="21" rx="9" ry="4.5" fill={p.pupMid} />
        {/* Resting round head */}
        <ellipse cx="-18" cy="2" rx="19" ry="16" fill={`url(#${uid}-pup)`} />
        {/* Snout */}
        <ellipse cx="-33" cy="8" rx="11" ry="7.5" fill={`url(#${uid}-pup)`} />
        {/* Button nose */}
        <ellipse cx="-42.5" cy="7.5" rx="3.8" ry="2.9" fill={p.pupNose} />
        <circle cx="-43.5" cy="6.4" r="1" fill={p.eyeGlint} fillOpacity="0.65" />
        {/* Closed sleepy eye arc */}
        <path
          d="M-28 2.5C-25.5 6 -21.5 6 -19 2.5"
          stroke={p.pupNose}
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />
        {/* Soft velvety floppy ear */}
        <path
          d="M-11 -10C-2 -11 6 -1 4 12C2 19 -8 18 -10 10C-12 2 -16 -6 -11 -10Z"
          fill={p.pupEar}
        />
        {/* Subtle cozy highlight on back */}
        <path
          d="M4 -12C15 -12 25 -8 31 -2"
          stroke={p.pupHi}
          strokeOpacity="0.55"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  }

  // Curious happy standing pup (`setup`)
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="4" cy="30" rx="38" ry="8.5" fill={p.shadow} />
      {/* Happy wagging tail */}
      <path
        d="M28 4C37 -2 41 -12 37 -19"
        stroke={p.pupMid}
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Far little legs */}
      <rect x="-12" y="14" width="8.5" height="14" rx="4.2" fill={p.pupDeep} />
      <rect x="17" y="13" width="8.5" height="15" rx="4.2" fill={p.pupDeep} />
      {/* Rounded dachshund torso */}
      <path
        d="M-22 2C-18 -9 18 -8 29 0C36 5 35 16 25 18C10 21 -14 21 -22 14C-27 10 -26 5 -22 2Z"
        fill={`url(#${uid}-pup)`}
      />
      {/* Near little legs */}
      <rect x="-19" y="13" width="9" height="16" rx="4.5" fill={p.pupMid} />
      <rect x="11" y="12" width="9" height="17" rx="4.5" fill={p.pupMid} />
      {/* Cute chest warmth */}
      <ellipse cx="-18" cy="8" rx="9" ry="7.5" fill={p.pupHi} fillOpacity="0.55" />
      {/* Round friendly head tilted toward Oswald */}
      <ellipse cx="-22" cy="-12" rx="18" ry="15.5" fill={`url(#${uid}-pup)`} />
      {/* Snout reaching left */}
      <ellipse cx="-38" cy="-8" rx="11.5" ry="7.5" fill={`url(#${uid}-pup)`} />
      {/* Cute button nose */}
      <ellipse cx="-47.5" cy="-9.5" rx="3.8" ry="3" fill={p.pupNose} />
      <circle cx="-48.5" cy="-10.6" r="1.1" fill={p.eyeGlint} fillOpacity="0.72" />
      {/* Joyful tiny smile */}
      <path
        d="M-38 -3C-35.5 -0.8 -32.2 -1.2 -30.5 -3.5"
        stroke={p.pupNose}
        strokeWidth="1.7"
        strokeLinecap="round"
        fill="none"
      />
      {/* Bright friendly eye */}
      <ellipse cx="-29.5" cy="-14.5" rx="3.1" ry="3.6" fill={p.eye} />
      <circle cx="-30.4" cy="-15.8" r="1.2" fill={p.eyeGlint} />
      {/* Soft rosy cheek */}
      <ellipse cx="-25" cy="-8" rx="4" ry="2.2" fill={p.cheek} fillOpacity="0.45" />
      {/* Floppy ear */}
      <path
        d="M-15 -22C-5 -23 2 -11 0 3C-2 10 -12 9 -14 0C-16 -9 -20 -18 -15 -22Z"
        fill={p.pupEar}
      />
      {/* Back highlight */}
      <path
        d="M-2 -4C8 -5 18 -4 25 -1"
        stroke={p.pupHi}
        strokeOpacity="0.58"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

/**
 * Woven plaid picnic blanket in soft perspective (`focus` scene).
 */
function PicnicBlanket({ p }: { p: Palette }) {
  return (
    <g>
      {/* Subtle grounded shadow under blanket */}
      <path
        d="M116 322L285 268L542 308L416 392L116 322Z"
        fill={p.shadow}
      />
      {/* Fringe tassels along front-left edge */}
      <g stroke={p.blanketBase} strokeWidth="2.6" strokeLinecap="round" opacity="0.88">
        <line x1="142" y1="325" x2="132" y2="334" />
        <line x1="168" y1="331" x2="158" y2="340" />
        <line x1="194" y1="337" x2="184" y2="346" />
        <line x1="220" y1="343" x2="210" y2="352" />
        <line x1="246" y1="349" x2="236" y2="358" />
        <line x1="272" y1="355" x2="262" y2="364" />
        <line x1="298" y1="361" x2="288" y2="370" />
        <line x1="324" y1="367" x2="314" y2="376" />
        <line x1="350" y1="373" x2="340" y2="382" />
        <line x1="376" y1="379" x2="366" y2="388" />
      </g>
      {/* Fringe tassels along front-right edge */}
      <g stroke={p.blanketShade} strokeWidth="2.4" strokeLinecap="round" opacity="0.85">
        <line x1="432" y1="378" x2="443" y2="386" />
        <line x1="458" y1="362" x2="469" y2="370" />
        <line x1="484" y1="346" x2="495" y2="354" />
        <line x1="510" y1="330" x2="521" y2="338" />
      </g>

      {/* Main blanket plane */}
      <path
        d="M128 317Q122 315 128 311L279 266Q288 263 298 265L530 301Q540 303 533 309L421 381Q412 387 401 384L128 317Z"
        fill={p.blanketBase}
      />

      {/* Woven sage diagonal bands (direction A) */}
      <g opacity="0.28" stroke={p.blanketStripeA} strokeWidth="14" strokeLinecap="round">
        <line x1="176" y1="302" x2="442" y2="366" />
        <line x1="230" y1="286" x2="492" y2="344" />
      </g>
      {/* Thin sky-slate accent lines (direction A) */}
      <g opacity="0.34" stroke={p.blanketStripeB} strokeWidth="3.2" strokeLinecap="round">
        <line x1="150" y1="310" x2="424" y2="376" />
        <line x1="205" y1="293" x2="468" y2="355" />
        <line x1="262" y1="276" x2="516" y2="328" />
      </g>
      {/* Cross-weave bands (direction B) */}
      <g opacity="0.25" stroke={p.blanketStripeB} strokeWidth="12" strokeLinecap="round">
        <line x1="200" y1="330" x2="342" y2="274" />
        <line x1="294" y1="354" x2="426" y2="288" />
        <line x1="382" y1="376" x2="500" y2="300" />
      </g>
      {/* Soft blanket thickness bevel */}
      <path
        d="M127 316L401 384Q412 387 421 381L534 308L534 313L421 386Q412 392 401 389L127 321Z"
        fill={p.blanketShade}
      />
    </g>
  );
}

/**
 * Cozy steaming ceramic teacup on a saucer (`focus` scene).
 */
function SteamingTeacup({
  x,
  y,
  p,
  uid,
}: {
  x: number;
  y: number;
  p: Palette;
  uid: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="21" rx="26" ry="7" fill={p.shadow} />
      {/* Saucer */}
      <ellipse cx="0" cy="17" rx="24" ry="7.5" fill={p.cupShade} />
      <ellipse cx="0" cy="14.5" rx="23.5" ry="6.8" fill={p.cupBody} />
      <ellipse cx="0" cy="14.5" rx="13" ry="3.6" fill={p.cupShade} fillOpacity="0.6" />
      {/* Handle */}
      <path
        d="M14 -2C25 -3 26 9 14 10"
        stroke={p.cupBody}
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Cup body */}
      <path
        d="M-15.5 -6C-15.5 8 -10.5 14.8 0 14.8C10.5 14.8 15.5 8 15.5 -6Z"
        fill={`url(#${uid}-cup)`}
      />
      {/* Rim & amber tea */}
      <ellipse cx="0" cy="-6" rx="15.5" ry="5" fill={p.cupBody} />
      <ellipse cx="0" cy="-6" rx="12.5" ry="3.5" fill={p.teaColor} />
      <ellipse cx="-3" cy="-7" rx="4.5" ry="1.1" fill={p.cupBody} fillOpacity="0.45" />
      {/* Gentle curling steam wisps */}
      <path
        d="M-4 -14C-9 -22 1 -28 -5 -37"
        stroke={p.steam}
        strokeOpacity="0.52"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M5 -13C10 -20 2 -27 7 -34"
        stroke={p.steam}
        strokeOpacity="0.38"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

/**
 * Glowing vintage park lantern for Dark Mode Midnight Park `focus` scene.
 */
function CampLantern({
  x,
  y,
  uid,
  p,
}: {
  x: number;
  y: number;
  uid: string;
  p: Palette;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Warm cast pool on blanket */}
      <ellipse cx="0" cy="30" rx="56" ry="20" fill={`url(#${uid}-lantern-pool)`} />
      {/* Arched wire handle */}
      <path
        d="M-16 -14C-16 -34 16 -34 16 -14"
        stroke="#46595E"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Wide metal cap */}
      <path
        d="M-19 -10C-17 -20 17 -20 19 -10C12 -6 -12 -6 -19 -10Z"
        fill="#394B4F"
      />
      <ellipse cx="0" cy="-16.5" rx="7" ry="3.5" fill="#4D6266" />
      {/* Glass globe glowing warm amber */}
      <path
        d="M-13 -8C-18 4 -17 16 -11 22L11 22C17 16 18 4 13 -8Z"
        fill={`url(#${uid}-lantern-glass)`}
      />
      {/* Inner soft flame */}
      <path
        d="M0 1C-4 7 -4 14 0 16C4 14 4 7 0 1Z"
        fill="#FFF8DF"
        fillOpacity="0.92"
      />
      {/* Protective cage bars */}
      <line x1="-13.5" y1="-7" x2="-11" y2="21" stroke="#304044" strokeWidth="1.6" />
      <line x1="13.5" y1="-7" x2="11" y2="21" stroke="#304044" strokeWidth="1.6" />
      <line x1="0" y1="-6" x2="0" y2="21" stroke="#304044" strokeWidth="1.1" strokeOpacity="0.55" />
      {/* Rounded base */}
      <path
        d="M-17 22C-17 29 17 29 17 22C14 19 -14 19 -17 22Z"
        fill="#2C3A3E"
      />
      <path
        d="M-14 21.5C-8 23.2 8 23.2 14 21.5"
        stroke={p.lanternWarm}
        strokeOpacity="0.4"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

/**
 * Open hardcover storybook held gently by Oswald in the `focus` scene.
 */
function OpenBook({
  x,
  y,
  p,
}: {
  x: number;
  y: number;
  p: Palette;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-4)`}>
      {/* Cover shadow */}
      <ellipse cx="0" cy="20" rx="28" ry="6" fill={p.shadow} />
      {/* Left cover */}
      <path
        d="M-30 -6L0 0L0 20L-27 14C-31 12 -32 -4 -30 -6Z"
        fill={p.bookCover}
      />
      {/* Right cover */}
      <path
        d="M30 -6L0 0L0 20L27 14C31 12 32 -4 30 -6Z"
        fill={p.bookCoverDark}
      />
      {/* Curved left cream page */}
      <path
        d="M-26 -8Q-13 -12 0 -2L0 17Q-13 10 -24 11Z"
        fill={p.bookPage}
      />
      {/* Curved right cream page */}
      <path
        d="M26 -8Q13 -12 0 -2L0 17Q13 10 24 11Z"
        fill={p.bookPageShade}
      />
      {/* Delicate calm text lines */}
      <g stroke={p.bookCover} strokeOpacity="0.28" strokeWidth="1.2" strokeLinecap="round">
        <line x1="-20" y1="-2" x2="-5" y2="1" />
        <line x1="-19" y1="3" x2="-5" y2="6" />
        <line x1="-18" y1="8" x2="-7" y2="10" />
        <line x1="5" y1="1" x2="20" y2="-2" />
        <line x1="5" y1="6" x2="19" y2="3" />
      </g>
    </g>
  );
}

/**
 * Full Oswald character assembly with mood-specific eyes, mouth, arms, and warm rim glow.
 */
function OswaldCharacter({
  x,
  y,
  scale = 1,
  variant,
  isDark,
  uid,
  p,
}: {
  x: number;
  y: number;
  scale?: number;
  variant: SceneVariant;
  isDark: boolean;
  uid: string;
  p: Palette;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* Soft grounded shadow */}
      <ellipse cx="0" cy="44" rx="58" ry="14" fill={p.shadow} />

      {/* Tentacles behind & around lower body */}
      <OswaldTentacles uid={uid} p={p} variant={variant} />

      {/* Chubby pear-dome clay head & body */}
      <path
        d="M0 -50C31 -50 47 -24 46 8C45 34 26 42 0 42C-26 42 -45 34 -46 8C-47 -24 -31 -50 0 -50Z"
        fill={`url(#${uid}-oswald)`}
      />

      {/* Warm lantern rim glow in Dark `focus` mode */}
      {isDark && variant === 'focus' && (
        <path
          d="M-43 -4C-46 18 -34 36 -14 40"
          stroke={p.lanternWarm}
          strokeOpacity="0.46"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Soft top-left sunlit clay rim */}
      <path
        d="M-31 -22C-26 -35 -14 -43 0 -44"
        stroke={isDark ? '#B7D3E6' : '#EBF4FA'}
        strokeOpacity={isDark ? '0.28' : '0.52'}
        strokeWidth="5.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Bowler hat */}
      <OswaldHat
        uid={uid}
        p={p}
        cx={variant === 'focus' ? 3 : -2}
        cy={-52}
        rotate={variant === 'focus' ? 6 : variant === 'breath' ? -3 : -5}
        scale={0.96}
      />

      {/* Soft rosy cheeks */}
      <ellipse cx="-24" cy="11" rx="7.2" ry="4.2" fill={p.cheek} fillOpacity="0.42" />
      <ellipse cx="24" cy="11" rx="7.2" ry="4.2" fill={p.cheek} fillOpacity="0.42" />

      {/* Facial expression per scene */}
      {variant === 'breath' ? (
        <g>
          {/* Serene closed meditating eye arcs */}
          <path
            d="M-21 -1C-17 4.5 -10 4.5 -6 -1"
            stroke={p.eye}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M6 -1C10 4.5 17 4.5 21 -1"
            stroke={p.eye}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Sweet gentle little 'o' exhaling mouth */}
          <ellipse cx="4" cy="13" rx="4.4" ry="3.8" fill={p.eye} fillOpacity="0.82" />
          <ellipse cx="5" cy="12" rx="1.6" ry="1" fill={p.cheek} fillOpacity="0.55" />
        </g>
      ) : (
        <g>
          {/* Big soulful oval clay eyes */}
          <ellipse
            cx="-14"
            cy={variant === 'focus' ? 2 : -1}
            rx="5.6"
            ry="6.6"
            fill={p.eye}
          />
          <ellipse
            cx="14"
            cy={variant === 'focus' ? 2 : -1}
            rx="5.6"
            ry="6.6"
            fill={p.eye}
          />
          {/* Glossy dual catchlights */}
          <circle
            cx="-15.8"
            cy={variant === 'focus' ? 0 : -3.4}
            r="2.1"
            fill={p.eyeGlint}
          />
          <circle
            cx="-12.2"
            cy={variant === 'focus' ? 4.4 : 1.4}
            r="0.9"
            fill={p.eyeGlint}
            fillOpacity="0.7"
          />
          <circle
            cx="12.2"
            cy={variant === 'focus' ? 0 : -3.4}
            r="2.1"
            fill={p.eyeGlint}
          />
          <circle
            cx="15.8"
            cy={variant === 'focus' ? 4.4 : 1.4}
            r="0.9"
            fill={p.eyeGlint}
            fillOpacity="0.7"
          />
          {/* Gentle tiny curved smile */}
          <path
            d={
              variant === 'focus'
                ? 'M-5.5 11.5C-2.5 15 2.5 15 5.5 11.5'
                : 'M-6.5 10.5C-2.5 15.2 2.5 15.2 6.5 10.5'
            }
            stroke={p.eye}
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* Open book held in front of Oswald on `focus` */}
      {variant === 'focus' && (
        <g>
          <OpenBook x={0} y={29} p={p} />
          {/* Cute little stubby hands holding book edges */}
          <ellipse cx="-27" cy="27" rx="8" ry="6.2" fill={p.oswaldMid} />
          <ellipse cx="27" cy="27" rx="8" ry="6.2" fill={p.oswaldMid} />
        </g>
      )}
    </g>
  );
}

/**
 * Drop-in scene artwork loader with rich soft-clay layered SVG fallbacks.
 * Automatically swaps to `public/assets/scenes/scene-{variant}-{theme}.webp`
 * once placed in the repo — zero code changes required.
 */
export function OswaldIllustration({
  variant,
  theme,
  className = '',
  alt,
}: OswaldIllustrationProps) {
  const uid = sanitizeSvgId(useId());
  const isDark = theme === 'dark';
  const p = getPalette(theme);
  const assetPath = getSceneAssetPath(variant, theme);
  const { status, onLoad, onError } = useOptionalAsset(assetPath);
  const label = alt ?? DEFAULT_ALT[variant];

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {/* Built-in storybook soft-clay SVG diorama (renders immediately at CLS=0) */}
      <svg
        viewBox="0 0 640 420"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        role={status === 'loaded' ? undefined : 'img'}
        aria-label={status === 'loaded' ? undefined : label}
        aria-hidden={status === 'loaded' ? true : undefined}
      >
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={p.skyTop} />
            <stop offset="56%" stopColor={p.skyMid} />
            <stop offset="100%" stopColor={p.skyLow} />
          </linearGradient>

          <radialGradient id={`${uid}-sun`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={p.sunCore} stopOpacity="0.92" />
            <stop offset="48%" stopColor={p.sunSoft} stopOpacity="0.45" />
            <stop offset="100%" stopColor={p.sunSoft} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`${uid}-hill`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={p.nearHillTop} />
            <stop offset="55%" stopColor={p.nearHillMid} />
            <stop offset="100%" stopColor={p.nearHillDeep} />
          </linearGradient>

          <linearGradient id={`${uid}-pine`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor={p.pineLight} />
            <stop offset="55%" stopColor={p.pineMid} />
            <stop offset="100%" stopColor={p.pineDark} />
          </linearGradient>

          <linearGradient id={`${uid}-trunk`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={p.trunkLight} />
            <stop offset="100%" stopColor={p.trunkDark} />
          </linearGradient>

          <radialGradient id={`${uid}-oswald`} cx="36%" cy="28%" r="72%">
            <stop offset="0%" stopColor={p.oswaldHi} />
            <stop offset="48%" stopColor={p.oswaldMid} />
            <stop offset="82%" stopColor={p.oswaldLow} />
            <stop offset="100%" stopColor={p.oswaldDeep} />
          </radialGradient>

          <radialGradient id={`${uid}-hat-crown`} cx="36%" cy="26%" r="72%">
            <stop offset="0%" stopColor={p.hatHi} />
            <stop offset="58%" stopColor={p.hatMid} />
            <stop offset="100%" stopColor={p.hatDeep} />
          </radialGradient>

          <linearGradient id={`${uid}-hat-brim`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={p.hatHi} />
            <stop offset="55%" stopColor={p.hatMid} />
            <stop offset="100%" stopColor={p.hatDeep} />
          </linearGradient>

          <radialGradient id={`${uid}-pup`} cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor={p.pupHi} />
            <stop offset="58%" stopColor={p.pupMid} />
            <stop offset="100%" stopColor={p.pupDeep} />
          </radialGradient>

          <linearGradient id={`${uid}-cup`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.cupBody} />
            <stop offset="100%" stopColor={p.cupShade} />
          </linearGradient>

          <linearGradient id={`${uid}-tree-puff`} x1="25%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#54735D' : '#A9C298'} />
            <stop offset="58%" stopColor={p.pineLight} />
            <stop offset="100%" stopColor={p.pineDark} />
          </linearGradient>

          <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.leafLight} />
            <stop offset="100%" stopColor={p.leafDark} />
          </linearGradient>

          <radialGradient id={`${uid}-lantern-glass`} cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#FFF7DC" />
            <stop offset="55%" stopColor="#F5C66D" />
            <stop offset="100%" stopColor="#C9883C" />
          </radialGradient>

          <radialGradient id={`${uid}-lantern-pool`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F6CA72" stopOpacity="0.48" />
            <stop offset="60%" stopColor="#D69A4A" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#D69A4A" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`${uid}-breath-arc`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={p.breathMist} stopOpacity="0.72" />
            <stop offset="65%" stopColor={p.breathMist} stopOpacity="0.32" />
            <stop offset="100%" stopColor={p.breathMist} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Soft sky backdrop */}
        <rect width="640" height="420" fill={`url(#${uid}-sky)`} />

        {/* Sky accents: Bright morning glow or Dark crescent moon + gentle stars */}
        {isDark ? (
          <g>
            {/* Subtle twinkling stars */}
            <circle cx="96" cy="58" r="1.7" fill="#F2EAD2" fillOpacity="0.65" />
            <circle cx="174" cy="42" r="1.2" fill="#E8ECE6" fillOpacity="0.48" />
            <circle cx="256" cy="72" r="1.4" fill="#F2EAD2" fillOpacity="0.52" />
            <circle cx="384" cy="50" r="1.6" fill="#E8ECE6" fillOpacity="0.55" />
            <circle cx="536" cy="64" r="1.5" fill="#F2EAD2" fillOpacity="0.62" />
            <circle cx="578" cy="112" r="1.1" fill="#E8ECE6" fillOpacity="0.45" />
            {/* Soft lunar halo */}
            <circle
              cx={variant === 'breath' ? 500 : 458}
              cy={variant === 'breath' ? 88 : 82}
              r="58"
              fill={p.sunSoft}
              fillOpacity="0.18"
            />
            {/* Crescent moon */}
            <path
              d={
                variant === 'breath'
                  ? 'M502 58C485 60 473 74 475 91C477 108 492 119 509 117C497 112 490 100 491 87C492 74 500 63 511 59C508 58 505 58 502 58Z'
                  : 'M460 52C443 54 431 68 433 85C435 102 450 113 467 111C455 106 448 94 449 81C450 68 458 57 469 53C466 52 463 52 460 52Z'
              }
              fill={p.moonColor}
            />
          </g>
        ) : (
          <g>
            {/* Soft morning dawn glow */}
            <circle
              cx={variant === 'focus' ? 495 : 470}
              cy={variant === 'setup' ? 98 : 86}
              r="142"
              fill={`url(#${uid}-sun)`}
            />
            {/* Puffy soft clouds */}
            <g fill={p.cloud} fillOpacity="0.82">
              <ellipse cx="148" cy="84" rx="46" ry="18" />
              <ellipse cx="122" cy="89" rx="28" ry="14" />
              <ellipse cx="178" cy="89" rx="30" ry="13" />
              <ellipse cx="378" cy="108" rx="40" ry="14" />
              <ellipse cx="404" cy="112" rx="24" ry="11" />
            </g>
          </g>
        )}

        {/* Rolling distant hills */}
        <path
          d="M0 242C96 196 194 214 316 238C434 260 546 184 640 218L640 420L0 420Z"
          fill={p.farHill}
        />
        <path
          d="M0 278C128 228 258 262 372 250C476 238 564 214 640 248L640 420L0 420Z"
          fill={p.midHill}
        />

        {/* Scene-specific mid-ground & hero composition */}
        {variant === 'setup' && (
          <g>
            {/* Flanking rounded pines */}
            <ClayPine x={76} y={288} scale={0.95} uid={uid} p={p} opacity={0.86} />
            <ClayPine x={144} y={272} scale={1.18} uid={uid} p={p} />
            <ClayPine x={508} y={272} scale={1.06} uid={uid} p={p} />
            <ClayPine x={578} y={292} scale={0.88} uid={uid} p={p} opacity={0.88} />

            {/* Soft foreground mossy meadow mound */}
            <path
              d="M0 306C146 266 472 260 640 314L640 420L0 420Z"
              fill={`url(#${uid}-hill)`}
            />

            {/* Soft sunlit moss highlight oval under Oswald & Pup */}
            <ellipse
              cx="332"
              cy="326"
              rx="196"
              ry="42"
              fill={p.mossGlow}
              fillOpacity={isDark ? '0.16' : '0.32'}
            />

            {/* Tiny pebbles & wildflowers */}
            <ellipse cx="148" cy="346" rx="18" ry="8" fill={p.pebbleDark} fillOpacity="0.45" />
            <ellipse cx="145" cy="343" rx="13" ry="5.5" fill={p.pebbleLight} fillOpacity="0.55" />
            <Wildflower x={190} y={340} color={p.flowerColors[0]} size={0.95} stemColor={p.pineDark} />
            <Wildflower x={218} y={356} color={p.flowerColors[1]} size={0.85} stemColor={p.pineDark} />
            <Wildflower x={470} y={348} color={p.flowerColors[2]} size={0.9} stemColor={p.pineDark} />
            <Wildflower x={516} y={336} color={p.flowerColors[3]} size={0.85} stemColor={p.pineDark} />
            <Wildflower x={112} y={334} color={p.flowerColors[1]} size={0.8} stemColor={p.pineDark} />

            {/* Oswald & curious happy dachshund standing side by side */}
            <OswaldCharacter
              x={268}
              y={270}
              scale={1.06}
              variant="setup"
              isDark={isDark}
              uid={uid}
              p={p}
            />
            <DachshundPup
              x={418}
              y={308}
              scale={0.96}
              sleeping={false}
              uid={uid}
              p={p}
            />
          </g>
        )}

        {variant === 'focus' && (
          <g>
            {/* Layered misty meadow pines framing the clearing */}
            <ClayPine x={72} y={268} scale={1.15} uid={uid} p={p} opacity={0.85} />
            <ClayPine x={136} y={252} scale={0.92} uid={uid} p={p} opacity={0.78} />
            <ClayPine x={508} y={248} scale={0.9} uid={uid} p={p} opacity={0.78} />
            <ClayPine x={574} y={268} scale={1.2} uid={uid} p={p} opacity={0.92} />

            {/* Soft diagonal background shafts for Bright dawn */}
            {!isDark && (
              <g opacity="0.28">
                <polygon points="410,0 500,0 320,310 210,310" fill={p.sunCore} />
                <polygon points="530,0 620,0 440,320 350,320" fill={p.sunCore} />
              </g>
            )}

            {/* Foreground moss hill */}
            <path
              d="M0 286C174 242 466 244 640 288L640 420L0 420Z"
              fill={`url(#${uid}-hill)`}
            />

            {/* Scattered soft wildflowers around the blanket */}
            <Wildflower x={92} y={338} color={p.flowerColors[0]} size={0.95} stemColor={p.pineDark} />
            <Wildflower x={118} y={362} color={p.flowerColors[2]} size={0.88} stemColor={p.pineDark} />
            <Wildflower x={534} y={346} color={p.flowerColors[1]} size={0.92} stemColor={p.pineDark} />
            <Wildflower x={568} y={330} color={p.flowerColors[0]} size={0.85} stemColor={p.pineDark} />
            <Wildflower x={476} y={382} color={p.flowerColors[3]} size={0.85} stemColor={p.pineDark} />

            {/* Woven plaid picnic blanket */}
            <PicnicBlanket p={p} />

            {/* Camp lantern glows softly on the blanket left in Dark Mode */}
            {isDark && <CampLantern x={198} y={292} uid={uid} p={p} />}

            {/* Steaming ceramic teacup & saucer */}
            <SteamingTeacup
              x={isDark ? 256 : 244}
              y={312}
              p={p}
              uid={uid}
            />

            {/* Oswald happily reading an open book */}
            <OswaldCharacter
              x={354}
              y={264}
              scale={1.08}
              variant="focus"
              isDark={isDark}
              uid={uid}
              p={p}
            />

            {/* Sleeping curled-up dachshund pup */}
            <DachshundPup
              x={458}
              y={326}
              scale={0.88}
              sleeping={true}
              uid={uid}
              p={p}
            />
          </g>
        )}

        {variant === 'breath' && (
          <g>
            {/* Distant soft accent pine */}
            <ClayPine x={558} y={266} scale={0.9} uid={uid} p={p} opacity={0.62} />

            {/* Foreground rounded moss hill */}
            <path
              d="M0 296C150 256 462 254 640 298L640 420L0 420Z"
              fill={`url(#${uid}-hill)`}
            />

            {/* Soft rounded sage tree trunk & sculpted clay puffs */}
            <g>
              <ellipse cx="164" cy="316" rx="58" ry="12" fill={p.shadow} />
              <path
                d="M140 318C144 274 148 228 156 184L188 184C186 226 188 274 196 318Z"
                fill={`url(#${uid}-trunk)`}
              />
              {/* Little side branch curving toward center */}
              <path
                d="M180 232C206 218 224 202 232 186"
                stroke={p.trunkDark}
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              {/* Sculpted layered clay foliage puffs */}
              <circle cx="116" cy="158" r="54" fill={`url(#${uid}-tree-puff)`} />
              <circle cx="218" cy="148" r="58" fill={`url(#${uid}-tree-puff)`} />
              <circle cx="170" cy="96" r="66" fill={`url(#${uid}-tree-puff)`} />
              <circle cx="252" cy="166" r="36" fill={`url(#${uid}-tree-puff)`} />
              {/* Gentle dappled foliage sheen */}
              <path
                d="M132 70C148 56 172 54 188 60"
                stroke={p.mossGlow}
                strokeOpacity={isDark ? '0.24' : '0.46'}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M84 142C90 128 104 120 116 118"
                stroke={p.mossGlow}
                strokeOpacity={isDark ? '0.22' : '0.42'}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* Mossy resting pebbles under the tree */}
            <ellipse cx="144" cy="336" rx="28" ry="12" fill={p.pebbleDark} />
            <ellipse cx="142" cy="332" rx="22" ry="9" fill={p.pebbleLight} />
            <ellipse cx="182" cy="346" rx="16" ry="7" fill={p.pebbleLight} fillOpacity="0.88" />
            <Wildflower x={238} y={352} color={p.flowerColors[0]} size={0.85} stemColor={p.pineDark} />
            <Wildflower x={526} y={348} color={p.flowerColors[1]} size={0.9} stemColor={p.pineDark} />

            {/* Oswald meditating peacefully */}
            <OswaldCharacter
              x={338}
              y={274}
              scale={1.06}
              variant="breath"
              isDark={isDark}
              uid={uid}
              p={p}
            />

            {/* Gentle breath stream curling toward floating sage leaf */}
            <path
              d="M358 286C392 284 410 250 436 244C450 241 458 246 468 238"
              stroke={`url(#${uid}-breath-arc)`}
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M364 292C398 294 420 264 448 258"
              stroke={`url(#${uid}-breath-arc)`}
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />

            {/* Floating veined sage-green leaf */}
            <g transform="translate(476 232) rotate(-28)">
              <path
                d="M-24 2C-16 -16 8 -18 24 0C10 18 -14 16 -24 2Z"
                fill={`url(#${uid}-leaf)`}
              />
              <path
                d="M-28 4Q-4 0 18 0"
                stroke={p.breathMist}
                strokeOpacity="0.58"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M-4 1L2 -6M4 1L9 -5M-6 2L-1 8"
                stroke={p.breathMist}
                strokeOpacity="0.38"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>

            {/* Sleeping curled-up dachshund beside Oswald */}
            <DachshundPup
              x={468}
              y={334}
              scale={0.86}
              sleeping={true}
              uid={uid}
              p={p}
            />
          </g>
        )}

        {/* Delicate ambient fireflies baked gently into dark scene */}
        {isDark && (
          <g fill={p.lanternWarm}>
            <circle cx="152" cy="218" r="2.2" fillOpacity="0.65" />
            <circle cx="288" cy="186" r="1.8" fillOpacity="0.5" />
            <circle cx="496" cy="242" r="2.3" fillOpacity="0.68" />
            <circle cx="542" cy="288" r="1.6" fillOpacity="0.48" />
          </g>
        )}
      </svg>

      {/* Optional `.webp` drop-in layer (zero flash / zero broken icon on missing file) */}
      {status !== 'missing' && (
        <img
          src={assetPath}
          alt={status === 'loaded' ? label : ''}
          aria-hidden={status === 'loaded' ? undefined : true}
          decoding="async"
          loading="eager"
          onLoad={onLoad}
          onError={onError}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
