import { memo, useId } from 'react';
import { Wind } from 'lucide-react';
import { COPY } from '../constants';
import { useBackButton } from '../hooks/useBackButton';

export interface ReturnGuardOverlayProps {
  open: boolean;
  reducedMotion?: boolean;
  onReturn: () => void;
}

/**
 * Soft frosted Return Guard overlay shown after returning from another tab or app.
 * Warm reminder only — never resets, pauses angrily, or penalizes the timer.
 */
function ReturnGuardOverlayInner({
  open,
  reducedMotion = false,
  onReturn,
}: ReturnGuardOverlayProps) {
  const titleId = useId();

  useBackButton(() => {
    onReturn();
    return true;
  }, open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-5"
      role="presentation"
    >
      {/* Frosted backdrop */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${reducedMotion ? '' : 'animate-fade-in'}`}
        style={{
          backgroundColor: 'rgba(15, 21, 23, 0.38)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        }}
      />

      {/* Warm centered dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`glass-surface relative z-10 flex w-full max-w-sm flex-col items-center rounded-card px-6 py-7 text-center ${
          reducedMotion ? '' : 'animate-sheet-in'
        }`}
      >
        <div
          aria-hidden="true"
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-pill border border-border-soft"
          style={{ backgroundColor: 'var(--bg-sage-soft)' }}
        >
          <Wind className="h-5 w-5 text-sage-text" />
        </div>

        <h2
          id={titleId}
          className="font-display text-[19px] font-semibold leading-snug text-ink"
        >
          {COPY.returnReminder}
        </h2>

        <button
          type="button"
          onClick={onReturn}
          className="mt-6 inline-flex min-h-[48px] min-w-[160px] items-center justify-center rounded-pill bg-sage px-7 font-display text-[15px] font-semibold text-on-sage shadow-pill transition-transform active:scale-[0.98]"
        >
          {COPY.returnButton}
        </button>
      </div>
    </div>
  );
}

export const ReturnGuardOverlay = memo(ReturnGuardOverlayInner);
