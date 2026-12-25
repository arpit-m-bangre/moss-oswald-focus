import { memo } from 'react';
import {
  LayoutGrid,
  Leaf,
  Moon,
  Settings,
  Sparkles,
  Square,
  Sun,
  Volume2,
} from 'lucide-react';
import type { DesktopLayoutMode, ThemeMode } from '../types';
import { BowlerLogo } from './BowlerLogo';
import type { NavTab } from './BottomPillNav';

export interface DesktopTopBarProps {
  theme: ThemeMode;
  activeTab: NavTab;
  layoutMode: DesktopLayoutMode;
  soundOpen?: boolean;
  onSelectFocus: () => void;
  onSelectSound: () => void;
  onSelectMoments: () => void;
  onToggleLayout: (next: DesktopLayoutMode) => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

/**
 * Shared floating desktop navigation bar (hidden below `md:` so mobile stays untouched).
 * Left: BowlerLogo + `oswald · focus`
 * Center: pill tabs (`Focus` · `Sound` · `Moments`)
 * Right: view switcher (`Simple` ↔ `Bento`), Bright/Dark toggle, Settings gear.
 */
function DesktopTopBarInner({
  theme,
  activeTab,
  layoutMode,
  soundOpen = false,
  onSelectFocus,
  onSelectSound,
  onSelectMoments,
  onToggleLayout,
  onToggleTheme,
  onOpenSettings,
}: DesktopTopBarProps) {
  const isDark = theme === 'dark';
  const isFocusActive = !soundOpen && activeTab === 'focus';
  const isSoundActive = soundOpen || activeTab === 'sound';
  const isMomentsActive = !soundOpen && activeTab === 'moments';

  const tabClass = (active: boolean) =>
    `inline-flex min-h-touch items-center gap-1.5 rounded-pill px-4 font-display text-[13px] font-semibold transition-[transform,background-color,color,box-shadow] active:scale-95 ${
      active
        ? 'bg-sage text-on-sage shadow-pill'
        : 'text-muted hover:text-ink'
    }`;

  return (
    <header
      aria-label="Desktop navigation"
      className="pointer-events-none fixed inset-x-0 top-0 z-30 hidden justify-center px-5 pt-4 md:flex lg:px-6"
    >
      <div className="pointer-events-auto flex w-full max-w-[1240px] items-center justify-between gap-4">
        {/* Left: brand lockup */}
        <button
          type="button"
          onClick={onSelectFocus}
          className="glass-pill inline-flex min-h-touch shrink-0 items-center gap-2.5 rounded-pill py-1.5 pl-2.5 pr-4 text-left transition-transform active:scale-95"
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-border-soft"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <BowlerLogo size={22} theme={theme} />
          </span>
          <span className="font-display text-[15px] font-semibold leading-none tracking-tight text-ink">
            oswald · focus
          </span>
        </button>

        {/* Center: pill tabs */}
        <nav
          aria-label="Primary desktop navigation"
          className="glass-pill inline-flex items-center gap-1 rounded-pill p-1"
        >
          <button
            type="button"
            onClick={onSelectFocus}
            aria-current={isFocusActive ? 'page' : undefined}
            className={tabClass(isFocusActive)}
          >
            <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Focus</span>
          </button>

          <button
            type="button"
            onClick={onSelectSound}
            aria-expanded={soundOpen}
            aria-pressed={isSoundActive}
            className={tabClass(isSoundActive)}
          >
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sound</span>
          </button>

          <button
            type="button"
            onClick={onSelectMoments}
            aria-current={isMomentsActive ? 'page' : undefined}
            className={tabClass(isMomentsActive)}
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Moments</span>
          </button>
        </nav>

        {/* Right: layout switcher + theme toggle + settings */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label="Desktop layout view"
            className="glass-pill inline-flex items-center gap-0.5 rounded-pill p-1"
          >
            <button
              type="button"
              onClick={() => onToggleLayout('sanctuary')}
              aria-pressed={layoutMode === 'sanctuary'}
              className={`inline-flex min-h-touch items-center gap-1.5 rounded-pill px-3 font-display text-[12px] font-semibold transition-[transform,background-color,color,box-shadow] active:scale-95 ${
                layoutMode === 'sanctuary'
                  ? 'bg-sage text-on-sage shadow-pill'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Square className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Simple</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleLayout('bento')}
              aria-pressed={layoutMode === 'bento'}
              className={`inline-flex min-h-touch items-center gap-1.5 rounded-pill px-3 font-display text-[12px] font-semibold transition-[transform,background-color,color,box-shadow] active:scale-95 ${
                layoutMode === 'bento'
                  ? 'bg-sage text-on-sage shadow-pill'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Bento</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to bright mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="glass-pill flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill text-ink transition-transform active:scale-95"
          >
            {isDark ? (
              <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="glass-pill flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill text-ink transition-transform active:scale-95"
          >
            <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

export const DesktopTopBar = memo(DesktopTopBarInner);
