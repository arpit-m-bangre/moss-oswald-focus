import {
  memo,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Check, Leaf, Sparkles, X } from 'lucide-react';
import {
  BODY_CHECK_CUES,
  CHARM_MAP,
  MAX_KEPT_THOUGHTS,
  TAGS,
  COPY,
} from '../constants';
import { useBackButton } from '../hooks/useBackButton';
import type { CharmId, ParkedThought, Tag } from '../types';
import { CharmIcon } from './CharmIcon';

export interface MemoryCompleteSavePayload {
  note: string;
  tag: Tag | null;
  nextStep: string;
}

export interface MemoryCompleteModalProps {
  open: boolean;
  elapsedMinutes: number;
  partial: boolean;
  unlockedCharmIds?: readonly CharmId[];
  parkedThoughts?: readonly ParkedThought[];
  keptCount?: number;
  initialTag?: Tag | null;
  initialNextStep?: string;
  reducedMotion?: boolean;
  onSave: (payload: MemoryCompleteSavePayload) => void;
  onSkip: () => void;
  onTriageThought?: (
    thoughtId: string,
    action: 'keep' | 'letGo',
  ) => boolean | void;
}

const RELEASE_FADE_MS = 220;
const THOUGHT_CAP_TIP = 'You already saved 3 for today.';

function formatElapsedChip(minutes: number): string {
  const safe = Number.isFinite(minutes) ? Math.max(0, minutes) : 0;
  const rounded = Math.round(safe * 10) / 10;
  if (Number.isInteger(rounded)) {
    return `${rounded}m`;
  }
  return `${rounded.toFixed(1)}m`;
}

/**
 * Warm post-session completion modal with partial credit, newly unlocked 3D charms,
 * rotating 20s body check cue, parked thought triage (max 3 kept), 1-line memory note,
 * and next-step bookmark.
 */
function MemoryCompleteModalInner({
  open,
  elapsedMinutes,
  partial,
  unlockedCharmIds = [],
  parkedThoughts = [],
  keptCount = 0,
  initialTag = null,
  initialNextStep = '',
  reducedMotion = false,
  onSave,
  onSkip,
  onTriageThought,
}: MemoryCompleteModalProps) {
  const titleId = useId();
  const noteInputId = useId();
  const nextStepInputId = useId();

  const bodyCueCursorRef = useRef(0);
  const releaseTimersRef = useRef<Map<string, number>>(new Map());

  const [note, setNote] = useState('');
  const [selectedTag, setSelectedTag] = useState<Tag | null>(initialTag);
  const [nextStep, setNextStep] = useState(initialNextStep);
  const [bodyCueIndex, setBodyCueIndex] = useState(0);
  const [releasingIds, setReleasingIds] = useState<Set<string>>(() => new Set());
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => new Set());
  const [keptIds, setKeptIds] = useState<Set<string>>(() => new Set());

  useBackButton(() => {
    onSkip();
    return true;
  }, open);

  // Reset form draft and rotate Body Check cue each time the modal opens.
  useEffect(() => {
    if (!open) return;

    setNote('');
    setSelectedTag(initialTag);
    setNextStep(initialNextStep);
    setReleasingIds(new Set());
    setDismissedIds(new Set());
    setKeptIds(new Set());

    const nextIdx = bodyCueCursorRef.current % BODY_CHECK_CUES.length;
    setBodyCueIndex(nextIdx);
    bodyCueCursorRef.current = (nextIdx + 1) % BODY_CHECK_CUES.length;
  }, [open, initialTag, initialNextStep]);

  // Close safely on Escape (preserving session minutes via onSkip).
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onSkip]);

  // Clear pending fade-out timers on unmount.
  useEffect(() => {
    const timers = releaseTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  if (!open) return null;

  const visibleThoughts = parkedThoughts.filter(
    (thought) =>
      thought.status === 'parked' && !dismissedIds.has(thought.id),
  );

  const atKeepLimit = keptCount >= MAX_KEPT_THOUGHTS;
  const elapsedLabel = formatElapsedChip(elapsedMinutes);
  const bodyCheckCue = BODY_CHECK_CUES[bodyCueIndex] ?? BODY_CHECK_CUES[0];
  const headingText = partial ? COPY.goodEnough : 'You cleared the fog.';

  const handleCycleBodyCue = () => {
    setBodyCueIndex((prev) => (prev + 1) % BODY_CHECK_CUES.length);
  };

  const handleKeepThought = (thoughtId: string) => {
    if (atKeepLimit || keptIds.has(thoughtId) || releasingIds.has(thoughtId)) {
      return;
    }
    const result = onTriageThought?.(thoughtId, 'keep');
    if (result === false) return;
    setKeptIds((prev) => {
      const next = new Set(prev);
      next.add(thoughtId);
      return next;
    });
  };

  const handleLetGoThought = (thoughtId: string) => {
    if (releasingIds.has(thoughtId) || dismissedIds.has(thoughtId)) {
      return;
    }

    if (reducedMotion) {
      setDismissedIds((prev) => {
        const next = new Set(prev);
        next.add(thoughtId);
        return next;
      });
      onTriageThought?.(thoughtId, 'letGo');
      return;
    }

    setReleasingIds((prev) => {
      const next = new Set(prev);
      next.add(thoughtId);
      return next;
    });

    const timerId = window.setTimeout(() => {
      releaseTimersRef.current.delete(thoughtId);
      setDismissedIds((prev) => {
        const next = new Set(prev);
        next.add(thoughtId);
        return next;
      });
      onTriageThought?.(thoughtId, 'letGo');
    }, RELEASE_FADE_MS);

    releaseTimersRef.current.set(thoughtId, timerId);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave({
      note: note.trim(),
      tag: selectedTag,
      nextStep: nextStep.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="presentation"
    >
      {/* Warm soft backdrop */}
      <div
        aria-hidden="true"
        onClick={onSkip}
        className={`absolute inset-0 ${reducedMotion ? '' : 'animate-fade-in'}`}
        style={{
          backgroundColor: 'rgba(15, 21, 23, 0.38)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        }}
      />

      {/* Modal / bottom sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[24px] border border-border-soft bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] shadow-soft sm:rounded-card ${
          reducedMotion ? '' : 'animate-sheet-in'
        }`}
      >
        {/* Warm sunbeam/lantern top glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 rounded-t-[24px]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, var(--glow-sun) 0%, transparent 72%)',
          }}
        />

        {/* Drag handle */}
        <div
          aria-hidden="true"
          className="relative mx-auto mb-3 h-1 w-10 rounded-pill"
          style={{ backgroundColor: 'var(--border-strong)' }}
        />

        {/* Header */}
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex flex-col items-start gap-2">
            <span
              className="timer-digits inline-flex items-center gap-1.5 rounded-pill border border-border-soft px-3 py-1 text-[12px] font-semibold text-sage-text"
              style={{ backgroundColor: 'var(--bg-sage-soft)' }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{elapsedLabel}</span>
            </span>

            <h2
              id={titleId}
              className="font-display text-[22px] font-semibold leading-snug text-ink"
            >
              {headingText}
            </h2>
          </div>

          <button
            type="button"
            onClick={onSkip}
            aria-label="Close and skip note"
            className="flex h-11 w-11 min-h-touch min-w-touch shrink-0 items-center justify-center rounded-pill border border-border-soft text-muted transition-colors hover:text-ink active:scale-95"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Newly unlocked 3D Charm badge(s) */}
        {unlockedCharmIds.length > 0 && (
          <section
            aria-label="Newly unlocked charms"
            className="relative mt-4 rounded-inner border border-border-soft px-3.5 py-3"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <p className="mb-2 text-[12px] font-semibold text-muted">
              {unlockedCharmIds.length === 1
                ? 'New charm unlocked'
                : 'New charms unlocked'}
            </p>
            <div className="flex flex-col gap-2">
              {unlockedCharmIds.map((charmId) => {
                const charm = CHARM_MAP[charmId];
                return (
                  <div
                    key={charmId}
                    className="flex items-center gap-3 rounded-charm border border-border-soft px-3 py-2"
                    style={{ backgroundColor: 'var(--bg-canvas)' }}
                  >
                    <CharmIcon id={charmId} unlocked size={48} />
                    <div className="min-w-0">
                      <p className="font-display text-[14px] font-semibold text-ink">
                        {charm?.name ?? charmId}
                      </p>
                      {charm?.description && (
                        <p className="text-[12px] leading-snug text-muted">
                          {charm.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Rotating 20s Body Check chip */}
        <div className="relative mt-4">
          <button
            type="button"
            onClick={handleCycleBodyCue}
            aria-label={`20s body check: ${bodyCheckCue}. Tap for another tip.`}
            className="flex min-h-touch w-full items-center justify-between gap-2 rounded-pill border border-border-soft px-4 py-2 text-left transition-transform active:scale-[0.99]"
            style={{ backgroundColor: 'var(--bg-sage-soft)' }}
          >
            <span className="inline-flex min-w-0 items-center gap-2 text-[13px] font-medium text-ink">
              <Leaf
                className="h-4 w-4 shrink-0 text-sage-text"
                aria-hidden="true"
              />
              <span className="truncate">{bodyCheckCue}</span>
            </span>
            <span className="shrink-0 text-[12px] font-medium text-sage-text">
              20s check
            </span>
          </button>
        </div>

        {/* Parked Thought Triage section */}
        {visibleThoughts.length > 0 && (
          <section
            aria-label="Thought triage"
            className="relative mt-5 flex flex-col gap-2.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-[14px] font-semibold text-ink">
                Sort parked thoughts
              </h3>
              <span className="timer-digits text-[12px] text-muted">
                {keptCount}/{MAX_KEPT_THOUGHTS} saved today
              </span>
            </div>

            {atKeepLimit && (
              <p
                role="status"
                className="rounded-inner border border-border-soft px-3 py-2 text-[12px] font-medium text-muted"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
              >
                {THOUGHT_CAP_TIP}
              </p>
            )}

            <ul className="flex flex-col gap-2">
              {visibleThoughts.map((thought) => {
                const isReleasing = releasingIds.has(thought.id);
                const isLocallyKept = keptIds.has(thought.id);

                return (
                  <li
                    key={thought.id}
                    data-releasing={isReleasing ? 'true' : 'false'}
                    className={`rounded-inner border border-border-soft p-3 transition-opacity duration-200 ${
                      isReleasing ? 'opacity-0' : 'opacity-100'
                    }`}
                    style={{ backgroundColor: 'var(--bg-surface-soft)' }}
                  >
                    <p className="break-words text-[14px] leading-snug text-ink">
                      {thought.text}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {isLocallyKept ? (
                        <span
                          className="inline-flex min-h-touch items-center gap-1.5 rounded-pill px-3.5 text-[12px] font-semibold text-sage-text"
                          style={{ backgroundColor: 'var(--bg-sage-soft)' }}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Saved</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={atKeepLimit || isReleasing}
                          onClick={() => handleKeepThought(thought.id)}
                          className="inline-flex min-h-touch items-center justify-center rounded-pill border border-border-soft bg-canvas px-3.5 text-[12px] font-semibold text-ink transition-[transform,background-color,border-color,opacity] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          {COPY.thoughtKeepButton}
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isReleasing}
                        onClick={() => handleLetGoThought(thought.id)}
                        className="inline-flex min-h-touch items-center justify-center rounded-pill border border-transparent px-3.5 text-[12px] font-medium text-muted transition-colors hover:text-ink active:scale-[0.98] disabled:opacity-50"
                      >
                        {COPY.thoughtLetGoButton}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* 1-line memory note + tags + next-step bookmark */}
        <form onSubmit={handleSubmit} className="relative mt-5 flex flex-col gap-3.5">
          <div>
            <label
              htmlFor={noteInputId}
              className="mb-1.5 block font-display text-[14px] font-semibold text-ink"
            >
              {COPY.notePrompt}
            </label>
            <input
              id={noteInputId}
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="One calm line…"
              maxLength={240}
              autoComplete="off"
              className="min-h-[48px] w-full rounded-inner border border-border-soft px-4 py-2.5 text-[14px] text-ink placeholder:text-muted focus:border-border-strong"
              style={{ backgroundColor: 'var(--bg-canvas)' }}
            />
          </div>

          {/* Optional tag pills */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Optional tags">
            {TAGS.map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTag(isSelected ? null : tag)}
                  className={`inline-flex min-h-touch items-center rounded-pill border px-3.5 text-[12px] font-semibold transition-[transform,background-color,border-color,color,box-shadow] active:scale-[0.98] ${
                    isSelected
                      ? 'border-transparent bg-sky-fill text-on-sky shadow-pill'
                      : 'border-border-soft bg-canvas text-muted hover:text-ink'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {/* Optional Next-Step Bookmark */}
          <div>
            <label
              htmlFor={nextStepInputId}
              className="mb-1.5 block text-[13px] font-medium text-muted"
            >
              {COPY.nextStepPrompt}
            </label>
            <input
              id={nextStepInputId}
              type="text"
              value={nextStep}
              onChange={(event) => setNextStep(event.target.value)}
              placeholder="Example: Open chapter 4, read first page"
              maxLength={160}
              autoComplete="off"
              className="min-h-[48px] w-full rounded-inner border border-border-soft px-4 py-2.5 text-[14px] text-ink placeholder:text-muted focus:border-border-strong"
              style={{ backgroundColor: 'var(--bg-canvas)' }}
            />
          </div>

          {/* Actions */}
          <div className="mt-1 flex flex-col gap-2">
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center rounded-pill bg-sage px-5 font-display text-[15px] font-semibold text-on-sage shadow-pill transition-transform active:scale-[0.98]"
            >
              Save note
            </button>

            <button
              type="button"
              onClick={onSkip}
              className="flex min-h-touch w-full items-center justify-center rounded-pill px-4 text-[13px] font-medium text-muted transition-colors hover:text-ink active:scale-[0.98]"
            >
              Skip for now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export const MemoryCompleteModal = memo(MemoryCompleteModalInner);
