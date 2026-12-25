import { memo, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { COPY } from '../constants';
import { useBackButton } from '../hooks/useBackButton';

export interface ThoughtBoxDrawerProps {
  open: boolean;
  openCount: number;
  antiCheckPrompt: boolean;
  reducedMotion?: boolean;
  onClose: () => void;
  onSaveThought: (text: string) => void;
}

const TOAST_DURATION_MS = 2200;

/**
 * Thought Box bottom sheet for active focus.
 * Lets the user park racing thoughts immediately and hides them till the session ends —
 * never renders the saved list during active focus so the brain can stop re-reading.
 */
function ThoughtBoxDrawerInner({
  open,
  openCount,
  antiCheckPrompt,
  reducedMotion = false,
  onClose,
  onSaveThought,
}: ThoughtBoxDrawerProps) {
  const titleId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [draft, setDraft] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const showTrustLine = antiCheckPrompt && openCount >= 2;

  useBackButton(() => {
    onClose();
    return true;
  }, open);

  useEffect(() => {
    if (!open) {
      setToastVisible(false);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      return;
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  if (!open) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (cleaned.length === 0) return;

    onSaveThought(cleaned);
    setDraft('');
    setToastVisible(true);

    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
      toastTimerRef.current = null;
    }, TOAST_DURATION_MS);

    inputRef.current?.focus();
  };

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

      {/* Bottom sheet dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[24px] border border-border-soft bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] shadow-soft sm:rounded-card ${
          reducedMotion ? '' : 'animate-sheet-in'
        }`}
      >
        {/* Handle indicator */}
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-pill"
          style={{ backgroundColor: 'var(--border-strong)' }}
        />

        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2
              id={titleId}
              className="font-display text-[18px] font-semibold leading-tight text-ink"
            >
              Thought box
            </h2>
            <p className="mt-0.5 text-[12px] text-muted">
              Hidden safely until your timer ends.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close thought box"
            className="flex h-11 w-11 min-h-touch min-w-touch shrink-0 items-center justify-center rounded-pill border border-border-soft text-muted transition-colors hover:text-ink active:scale-95"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Gentle anti-checking reminder (shown only on repeat opens in same session) */}
        {showTrustLine && (
          <p
            role="status"
            className="mb-3 rounded-inner border border-border-soft px-3.5 py-2 text-[13px] font-medium text-sage-text"
            style={{ backgroundColor: 'var(--bg-sage-soft)' }}
          >
            {COPY.alreadySaved}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label htmlFor={inputId} className="sr-only">
            Write a thought to hide until the end
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={COPY.thoughtPlaceholder}
            maxLength={240}
            autoComplete="off"
            className="min-h-[48px] w-full rounded-inner border border-border-soft px-4 py-2.5 text-[14px] text-ink placeholder:text-muted focus:border-border-strong"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          />

          <button
            type="submit"
            disabled={draft.trim().length === 0}
            className="flex min-h-[48px] w-full items-center justify-center rounded-pill bg-sage px-5 font-display text-[15px] font-semibold text-on-sage shadow-pill transition-transform active:scale-[0.98] disabled:opacity-50"
          >
            {COPY.thoughtHideButton}
          </button>
        </form>

        {/* Quiet confirmation toast */}
        <div
          aria-live="polite"
          className="mt-3 flex min-h-[28px] items-center justify-center"
        >
          {toastVisible && (
            <p
              className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-[13px] font-medium text-sage-text ${
                reducedMotion ? '' : 'animate-fade-in'
              }`}
              style={{ backgroundColor: 'var(--bg-sage-soft)' }}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Saved safely till later.</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export const ThoughtBoxDrawer = memo(ThoughtBoxDrawerInner);
