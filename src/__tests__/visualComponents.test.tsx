import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHARM_IDS } from '../constants';
import { clearOptionalAssetCache } from '../components/assetCache';
import { BowlerLogo } from '../components/BowlerLogo';
import { CharmIcon, getCharmAssetPath } from '../components/CharmIcon';
import {
  OswaldIllustration,
  getSceneAssetPath,
  type SceneVariant,
} from '../components/OswaldIllustration';
import { SceneCanvas } from '../components/SceneCanvas';
import type { ThemeMode } from '../types';

afterEach(() => {
  cleanup();
  clearOptionalAssetCache();
});

const VARIANTS: readonly SceneVariant[] = ['setup', 'focus', 'breath'];
const THEMES: readonly ThemeMode[] = ['light', 'dark'];

describe('BowlerLogo', () => {
  it('renders decorative and accessible variants for light and dark themes', () => {
    const { container, rerender } = render(<BowlerLogo size={32} theme="light" />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('width')).toBe('32');

    rerender(<BowlerLogo size={24} theme="dark" decorative={false} />);
    expect(screen.getByRole('img', { name: /oswald focus bowler hat/i })).toBeTruthy();
  });

  it('uses unique SVG gradient IDs when mounted multiple times', () => {
    const { container } = render(
      <div>
        <BowlerLogo theme="light" />
        <BowlerLogo theme="dark" />
      </div>,
    );
    const ids = Array.from(container.querySelectorAll('defs [id]')).map((el) =>
      el.getAttribute('id'),
    );
    expect(ids.length).toBeGreaterThan(2);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('OswaldIllustration', () => {
  it('builds expected drop-in .webp asset paths for every variant and theme', () => {
    for (const variant of VARIANTS) {
      for (const theme of THEMES) {
        expect(getSceneAssetPath(variant, theme)).toBe(
          `/assets/scenes/scene-${variant}-${theme}.webp`,
        );
      }
    }
  });

  it('renders all 3 variants in both light and dark modes with fallback SVG artwork', () => {
    for (const variant of VARIANTS) {
      for (const theme of THEMES) {
        const { container, unmount } = render(
          <OswaldIllustration variant={variant} theme={theme} />,
        );
        const svg = container.querySelector('svg');
        const img = container.querySelector('img');
        expect(svg).not.toBeNull();
        expect(svg?.getAttribute('viewBox')).toBe('0 0 640 420');
        expect(img?.getAttribute('src')).toBe(getSceneAssetPath(variant, theme));
        unmount();
      }
    }
  });

  it('hides missing .webp layer cleanly on error and reveals it on load', () => {
    const { container, rerender } = render(
      <OswaldIllustration variant="focus" theme="light" />,
    );
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.className).toContain('opacity-0');

    fireEvent.error(img!);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();

    clearOptionalAssetCache();
    rerender(<OswaldIllustration variant="breath" theme="dark" />);
    const loadedImg = container.querySelector('img');
    expect(loadedImg).not.toBeNull();
    fireEvent.load(loadedImg!);
    expect(loadedImg?.className).toContain('opacity-100');
  });

  it('never contains pure #000000 or harsh red literals', () => {
    for (const variant of VARIANTS) {
      for (const theme of THEMES) {
        const { container, unmount } = render(
          <OswaldIllustration variant={variant} theme={theme} />,
        );
        const markup = container.innerHTML.toLowerCase();
        expect(markup).not.toContain('#000000');
        expect(markup).not.toContain('#000"');
        expect(markup).not.toContain('#ff0000');
        expect(markup).not.toContain('#ef4444');
        unmount();
      }
    }
  });
});

describe('SceneCanvas', () => {
  it('enforces aspect ratio (CLS=0) and clamps progress safely', () => {
    const { container, rerender } = render(
      <SceneCanvas variant="focus" theme="light" progress={-0.5} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('aspect-[16/10]');
    expect(root.getAttribute('data-clarity')).toBe('0');

    rerender(<SceneCanvas variant="focus" theme="light" progress={0.42} />);
    expect(root.getAttribute('data-clarity')).toBe('42');

    rerender(<SceneCanvas variant="focus" theme="dark" progress={2.5} />);
    expect(root.getAttribute('data-clarity')).toBe('100');

    rerender(<SceneCanvas variant="focus" theme="dark" progress={Number.NaN} />);
    expect(root.getAttribute('data-clarity')).toBe('0');
  });

  it('disables drifting fog, sunbeam, lantern, and firefly animations when reducedMotion is true', () => {
    const { container, rerender } = render(
      <SceneCanvas variant="focus" theme="light" progress={0.5} reducedMotion={false} />,
    );
    expect(container.querySelector('.animate-fog-drift')).not.toBeNull();
    expect(container.querySelector('.animate-sunbeam-bloom')).not.toBeNull();

    rerender(
      <SceneCanvas variant="focus" theme="light" progress={0.5} reducedMotion={true} />,
    );
    expect(container.querySelector('.animate-fog-drift')).toBeNull();
    expect(container.querySelector('.animate-fog-drift-slow')).toBeNull();
    expect(container.querySelector('.animate-sunbeam-bloom')).toBeNull();

    rerender(
      <SceneCanvas variant="focus" theme="dark" progress={0.5} reducedMotion={false} />,
    );
    expect(container.querySelector('.animate-lantern-warmth')).not.toBeNull();
    expect(container.querySelectorAll('.animate-firefly-float').length).toBeGreaterThan(0);

    rerender(
      <SceneCanvas variant="focus" theme="dark" progress={0.5} reducedMotion={true} />,
    );
    expect(container.querySelector('.animate-lantern-warmth')).toBeNull();
    expect(container.querySelectorAll('.animate-firefly-float').length).toBe(0);
  });

  it('renders overlay children cleanly above atmospheric layers', () => {
    render(
      <SceneCanvas variant="breath" theme="dark" progress={0.6}>
        <span>Inhale · 4s</span>
      </SceneCanvas>,
    );
    expect(screen.getByText('Inhale · 4s')).toBeTruthy();
  });
});

describe('CharmIcon', () => {
  it('renders all 8 collectible charms with matching .webp paths and unique IDs', () => {
    const { container } = render(
      <div>
        {CHARM_IDS.map((id) => (
          <CharmIcon key={id} id={id} unlocked={true} size={48} />
        ))}
      </div>,
    );
    const items = container.querySelectorAll('[data-charm]');
    expect(items.length).toBe(8);

    const ids = Array.from(container.querySelectorAll('defs [id]')).map((el) =>
      el.getAttribute('id'),
    );
    expect(new Set(ids).size).toBe(ids.length);

    for (const id of CHARM_IDS) {
      expect(getCharmAssetPath(id)).toBe(`/assets/charms/${id}.webp`);
      const img = container.querySelector(`img[src="/assets/charms/${id}.webp"]`);
      expect(img).not.toBeNull();
    }
  });

  it('shows soft desaturated silhouette when locked with zero padlock markup', () => {
    const { container } = render(<CharmIcon id="lantern" unlocked={false} size={44} />);
    const el = container.querySelector('[data-charm="lantern"]');
    expect(el?.getAttribute('data-unlocked')).toBe('false');
    expect(el?.className).toContain('grayscale');
    expect(el?.className).toContain('opacity-40');
    expect(screen.getByRole('img', { name: /lantern \(locked\)/i })).toBeTruthy();
    expect(container.innerHTML.toLowerCase()).not.toContain('padlock');
  });
});
