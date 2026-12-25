import { memo } from 'react';
import { Leaf, Sparkles, Volume2 } from 'lucide-react';

export type NavTab = 'focus' | 'sound' | 'moments';

export interface BottomPillNavProps {
  activeTab: NavTab;
  visible: boolean;
  soundOpen?: boolean;
  reducedMotion?: boolean;
  onSelectFocus: () => void;
  onSelectSound: () => void;
  onSelectMoments: () => void;
}

/**
 * Floating mobile bottom pill navigation (`Focus · Sound · Moments`).
 * Anchored safely above the Android gesture bar (`pb-safe`) and hidden
 * during active Focus and Mindful Breath screens.
 */
function BottomPillNavInner({
  activeTab,
  visible,
  soundOpen = false,
  reducedMotion = false,
  onSelectFocus,
  onSelectSound,
  onSelectMoments,
}: BottomPillNavProps) {
  if (!visible) return null;

  const isFocusActive = !soundOpen && activeTab === 'focus';
  const isSoundActive = soundOpen || activeTab === 'sound';
  const isMomentsActive = !soundOpen && activeTab === 'moments';

  const baseItemClass =
    'inline-flex min-h-touch flex-1 items-center justify-center gap-1.5 rounded-pill px-2.5 sm:px-4 font-display text-[13px] font-semibold transition-[transform,background-color,color,box-shadow] active:scale-95';

  return (
    <nav
      aria-label="Main navigation"
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] md:hidden ${
        reducedMotion ? '' : 'animate-fade-in'
      }`}
    >
      <div className="glass-pill pointer-events-auto flex w-full max-w-[332px] items-center gap-1 rounded-pill p-1.5">
        <button
          type="button"
          onClick={onSelectFocus}
          aria-current={isFocusActive ? 'page' : undefined}
          className={`${baseItemClass} ${
            isFocusActive
              ? 'bg-sage text-on-sage shadow-pill'
              : 'text-muted hover:text-ink'
          }`}
        >
          <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Focus</span>
        </button>

        <button
          type="button"
          onClick={onSelectSound}
          aria-expanded={soundOpen}
          aria-pressed={isSoundActive}
          className={`${baseItemClass} ${
            isSoundActive
              ? 'bg-sage text-on-sage shadow-pill'
              : 'text-muted hover:text-ink'
          }`}
        >
          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sound</span>
        </button>

        <button
          type="button"
          onClick={onSelectMoments}
          aria-current={isMomentsActive ? 'page' : undefined}
          className={`${baseItemClass} ${
            isMomentsActive
              ? 'bg-sage text-on-sage shadow-pill'
              : 'text-muted hover:text-ink'
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Moments</span>
        </button>
      </div>
    </nav>
  );
}

export const BottomPillNav = memo(BottomPillNavInner);
