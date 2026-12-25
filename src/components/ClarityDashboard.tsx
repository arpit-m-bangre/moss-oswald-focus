import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  Feather,
  Search,
  Settings,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  CHARMS,
  CHARM_MAP,
  COPY,
  DEFAULT_DAILY_GOAL_MINUTES,
  MAX_KEPT_THOUGHTS,
  TAGS,
} from '../constants';
import {
  computeMossWeek,
  getEffortVault,
  getKeptThoughtsCount,
  getTodayMinutes,
  localDateKey,
} from '../storage/store';
import type { AppStateData, CharmId, SessionEntry, Tag } from '../types';
import { CharmIcon } from './CharmIcon';

type ClarityTab = 'notes' | 'effort' | 'thoughts';
type TagFilter = 'All' | Tag;

export interface ClarityDashboardProps {
  data: AppStateData;
  dailyGoalMinutes?: number;
  reducedMotion?: boolean;
  onOpenSettings: () => void;
  onStartTwoMin: (intention?: string) => void;
  onLetGoThought: (thoughtId: string) => void;
}

const RELEASE_FADE_MS = 220;

function formatMinutes(minutes: number): string {
  const safe = Number.isFinite(minutes) ? Math.max(0, minutes) : 0;
  const rounded = Math.round(safe * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}m` : `${rounded.toFixed(1)}m`;
}

function formatShortDate(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return 'Today';
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return dateKey;
  }
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const todayParts = todayKey.split('-').map(Number);
  if (todayParts.length === 3 && todayParts.every((n) => Number.isFinite(n))) {
    const todayDate = new Date(todayParts[0], todayParts[1] - 1, todayParts[2]);
    const diffDays = Math.round(
      (todayDate.getTime() - target.getTime()) / 86_400_000,
    );
    if (diffDays === 1) return 'Yesterday';
  }
  return target.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function sessionPrimaryLine(session: SessionEntry): string {
  const note = session.note.trim();
  if (note.length > 0) return note;
  const intention = session.intention.trim();
  if (intention.length > 0) return intention;
  if (session.mode === 'urge') return 'Waited out the urge calmly';
  if (session.mode === 'mvd') return 'Bad-day minimum reset';
  if (session.mode === 'starter') return 'Started with 2 quiet minutes';
  return 'Quiet focus session';
}

function ClarityDashboardInner({
  data,
  dailyGoalMinutes = DEFAULT_DAILY_GOAL_MINUTES,
  reducedMotion = false,
  onOpenSettings,
  onStartTwoMin,
  onLetGoThought,
}: ClarityDashboardProps) {
  const headingId = useId();
  const searchId = useId();
  const releaseTimersRef = useRef<Map<string, number>>(new Map());

  const [activeTab, setActiveTab] = useState<ClarityTab>('notes');
  const [selectedCharmId, setSelectedCharmId] = useState<CharmId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<TagFilter>('All');
  const [releasingIds, setReleasingIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const timers = releaseTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const todayKey = localDateKey();
  const safeGoal =
    Number.isFinite(dailyGoalMinutes) && dailyGoalMinutes > 0
      ? dailyGoalMinutes
      : DEFAULT_DAILY_GOAL_MINUTES;

  const todayMinutes = useMemo(
    () => getTodayMinutes(data, todayKey),
    [data, todayKey],
  );
  const mossWeek = useMemo(() => computeMossWeek(data), [data]);
  const effortVault = useMemo(() => getEffortVault(data), [data]);
  const keptTodayCount = useMemo(
    () => getKeptThoughtsCount(data, todayKey),
    [data, todayKey],
  );

  const unlockedCharmSet = useMemo(
    () => new Set<CharmId>(data.charms.map((c) => c.id)),
    [data.charms],
  );

  const keptThoughts = useMemo(
    () =>
      data.thoughts
        .filter((thought) => thought.status === 'kept')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data.thoughts],
  );

  const sortedSessions = useMemo(
    () => [...data.sessions].sort((a, b) => b.endedAt.localeCompare(a.endedAt)),
    [data.sessions],
  );

  const filteredSessions = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return sortedSessions.filter((session) => {
      if (tagFilter !== 'All' && session.tag !== tagFilter) {
        return false;
      }
      if (normalizedQuery.length === 0) return true;
      const haystack = [
        session.note,
        session.intention,
        session.nextStep,
        session.tag ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [sortedSessions, searchQuery, tagFilter]);

  const goalPercent = Math.min(100, Math.round((todayMinutes / safeGoal) * 100));
  const selectedCharm = selectedCharmId ? CHARM_MAP[selectedCharmId] : null;
  const selectedCharmUnlocked = selectedCharmId
    ? unlockedCharmSet.has(selectedCharmId)
    : false;
  const hasActiveFilter =
    searchQuery.trim().length > 0 || tagFilter !== 'All';

  const handleToggleCharm = (id: CharmId) => {
    setSelectedCharmId((prev) => (prev === id ? null : id));
  };

  const handleLetGo = (thoughtId: string) => {
    if (releasingIds.has(thoughtId)) return;
    if (reducedMotion) {
      onLetGoThought(thoughtId);
      return;
    }
    setReleasingIds((prev) => {
      const next = new Set(prev);
      next.add(thoughtId);
      return next;
    });
    const timerId = window.setTimeout(() => {
      releaseTimersRef.current.delete(thoughtId);
      onLetGoThought(thoughtId);
    }, RELEASE_FADE_MS);
    releaseTimersRef.current.set(thoughtId, timerId);
  };

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col gap-4 px-4 pt-[max(0.875rem,env(safe-area-inset-top,0px))] pb-[calc(env(safe-area-inset-bottom,0px)+6.5rem)] md:max-w-[920px] md:px-6 md:pt-24 md:pb-12"
    >
      {/* Header: today · clarity + Settings gear */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1
            id={headingId}
            className="font-display text-[20px] font-semibold leading-tight tracking-tight text-ink"
          >
            today · clarity
          </h1>
          <p className="text-[12px] text-muted">
            Every calm minute counts.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open settings"
          className="glass-pill flex h-11 w-11 min-h-touch min-w-touch shrink-0 items-center justify-center rounded-pill text-ink transition-transform active:scale-95 md:hidden"
        >
          <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </header>

      {/* Soft elevated stats card: Today's focus + Moss Week + Daily goal bar */}
      <div className="glass-surface flex flex-col gap-4 rounded-card p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-medium text-muted">today's focus</p>
            <p className="timer-digits text-[34px] font-semibold leading-none tracking-tight text-ink">
              {formatMinutes(todayMinutes)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[12px] font-medium text-muted">
              calm days this week
            </p>
            <p className="timer-digits text-[16px] font-semibold leading-tight text-sage-text">
              {mossWeek.activeDays} of {mossWeek.totalDays} days
            </p>
          </div>
        </div>

        {/* Gentle sage progress bar toward dailyGoalMinutes */}
        <div className="flex flex-col gap-1.5">
          <div
            role="progressbar"
            aria-label="Daily calm goal progress"
            aria-valuemin={0}
            aria-valuemax={safeGoal}
            aria-valuenow={Math.min(todayMinutes, safeGoal)}
            className="h-2.5 w-full overflow-hidden rounded-pill border border-border-soft"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <div
              className={`h-full rounded-pill bg-sage ${
                reducedMotion
                  ? ''
                  : 'transition-[width] duration-300 ease-out'
              }`}
              style={{ width: `${goalPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span className="timer-digits">
              {todayMinutes >= safeGoal
                ? `Goal met · ${formatMinutes(safeGoal)}`
                : `${formatMinutes(todayMinutes)} of ${formatMinutes(safeGoal)} goal`}
            </span>
            <span className="timer-digits">{goalPercent}%</span>
          </div>
        </div>

        {/* Moss Week: 7 calm Mon–Sun dots — zero red broken streaks */}
        <div
          aria-label="Moss week calm days"
          className="grid grid-cols-7 gap-1.5 pt-0.5"
        >
          {mossWeek.days.map((day) => (
            <div
              key={day.dateKey}
              className="flex flex-col items-center gap-1.5"
            >
              <div
                aria-label={`${day.label}: ${
                  day.showedUp
                    ? `${formatMinutes(day.minutes)} calm focus`
                    : 'resting day'
                }`}
                data-showed-up={day.showedUp ? 'true' : 'false'}
                className={`flex h-9 w-9 items-center justify-center rounded-pill border transition-colors ${
                  day.showedUp
                    ? 'border-transparent bg-sage text-on-sage shadow-pill'
                    : day.isToday
                      ? 'border-border-strong bg-surface text-muted'
                      : 'border-border-soft bg-canvas text-muted'
                }`}
                style={
                  day.isToday && !day.showedUp
                    ? { backgroundColor: 'var(--bg-sage-soft)' }
                    : undefined
                }
              >
                {day.showedUp ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-pill"
                    style={{ backgroundColor: 'var(--border-strong)' }}
                  />
                )}
              </div>
              <span
                className={`text-[12px] leading-none ${
                  day.isToday ? 'font-semibold text-ink' : 'text-muted'
                }`}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Collected Moments shelf — all 8 charms */}
      <section
        aria-label="Collected moments"
        className="glass-surface flex flex-col gap-3 rounded-card p-4"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-[15px] font-semibold text-ink">
            Collected moments
          </h2>
          <span className="timer-digits text-[12px] font-medium text-muted">
            {unlockedCharmSet.size} of {CHARMS.length}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {CHARMS.map((charm) => {
            const unlocked = unlockedCharmSet.has(charm.id);
            const selected = selectedCharmId === charm.id;
            return (
              <button
                key={charm.id}
                type="button"
                onClick={() => handleToggleCharm(charm.id)}
                aria-pressed={selected}
                aria-label={`${charm.name}${unlocked ? '' : ' (locked)'}`}
                className={`flex min-h-[64px] flex-col items-center justify-center rounded-charm border p-2 transition-[transform,background-color,border-color,box-shadow] active:scale-95 ${
                  selected
                    ? 'border-border-strong bg-canvas shadow-pill'
                    : 'border-border-soft bg-surface hover:border-border-strong'
                }`}
              >
                <CharmIcon id={charm.id} unlocked={unlocked} size={42} />
              </button>
            );
          })}
        </div>

        {selectedCharm && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-inner border border-border-soft px-3.5 py-2.5 text-[13px]"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-semibold text-ink">
                {selectedCharm.name}
              </span>
              <span className="text-[12px] font-medium text-sage-text">
                {selectedCharmUnlocked ? 'Kept forever' : 'Quietly waiting'}
              </span>
            </div>
            <p className="mt-0.5 text-[12px] leading-snug text-muted">
              {selectedCharm.description}
            </p>
          </div>
        )}
      </section>

      {/* Inner Tabs: Notes · I did it anyway · Saved thoughts */}
      <div className="flex flex-col gap-3">
        <div
          role="tablist"
          aria-label="Clarity views"
          className="glass-pill grid grid-cols-3 gap-1 rounded-pill p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notes'}
            onClick={() => setActiveTab('notes')}
            className={`min-h-touch rounded-pill px-2 text-[12px] font-semibold leading-tight transition-[transform,background-color,color,box-shadow] active:scale-95 ${
              activeTab === 'notes'
                ? 'bg-sage text-on-sage shadow-pill'
                : 'text-muted hover:text-ink'
            }`}
          >
            Notes
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'effort'}
            onClick={() => setActiveTab('effort')}
            className={`min-h-touch rounded-pill px-2 text-[12px] font-semibold leading-tight transition-[transform,background-color,color,box-shadow] active:scale-95 ${
              activeTab === 'effort'
                ? 'bg-sage text-on-sage shadow-pill'
                : 'text-muted hover:text-ink'
            }`}
          >
            I did it anyway
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'thoughts'}
            onClick={() => setActiveTab('thoughts')}
            className={`min-h-touch rounded-pill px-2 text-[12px] font-semibold leading-tight transition-[transform,background-color,color,box-shadow] active:scale-95 ${
              activeTab === 'thoughts'
                ? 'bg-sage text-on-sage shadow-pill'
                : 'text-muted hover:text-ink'
            }`}
          >
            Saved thoughts
          </button>
        </div>

        {/* Tab 1: Notes */}
        {activeTab === 'notes' && (
          <div role="tabpanel" aria-label="Notes" className="flex flex-col gap-3">
            {/* Search input */}
            <div className="relative flex items-center">
              <label htmlFor={searchId} className="sr-only">
                Search notes
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search notes…"
                autoComplete="off"
                className="min-h-[44px] w-full rounded-pill border border-border-soft bg-surface py-2 pl-10 pr-11 text-[14px] text-ink placeholder:text-muted focus:border-border-strong"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0.5 flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill text-muted hover:text-ink active:scale-95"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Tag filter chips */}
            <div
              role="group"
              aria-label="Filter notes by tag"
              className="flex flex-wrap gap-1.5"
            >
              {(['All', ...TAGS] as const).map((tag) => {
                const selected = tagFilter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setTagFilter(tag)}
                    className={`inline-flex min-h-touch min-w-touch items-center justify-center rounded-pill border px-3 text-[12px] font-semibold transition-[transform,background-color,border-color,color,box-shadow] active:scale-95 ${
                      selected
                        ? 'border-transparent bg-sky-fill text-on-sky shadow-pill'
                        : 'border-border-soft bg-surface text-muted hover:text-ink'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            {data.sessions.length === 0 ? (
              <div className="glass-surface flex flex-col items-center gap-3 rounded-inner px-5 py-7 text-center">
                <Sparkles
                  className="h-5 w-5 text-sage-text"
                  aria-hidden="true"
                />
                <p className="max-w-[240px] text-[14px] text-muted">
                  {COPY.emptyNotes}
                </p>
                <button
                  type="button"
                  onClick={() => onStartTwoMin()}
                  className="inline-flex min-h-touch items-center gap-1.5 rounded-pill bg-sage px-5 font-display text-[13px] font-semibold text-on-sage shadow-pill transition-transform active:scale-95"
                >
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start 2m</span>
                </button>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="glass-surface flex flex-col items-center gap-2.5 rounded-inner px-5 py-6 text-center">
                <p className="text-[14px] text-muted">
                  No notes match that filter.
                </p>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setTagFilter('All');
                    }}
                    className="inline-flex min-h-touch items-center rounded-pill border border-border-soft bg-surface px-4 text-[12px] font-semibold text-ink transition-transform active:scale-95"
                  >
                    Clear filter
                  </button>
                )}
              </div>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {filteredSessions.map((session) => (
                  <li
                    key={session.id}
                    className="rounded-inner border border-border-soft bg-surface px-4 py-3 shadow-soft"
                  >
                    <p className="break-words text-[14px] font-medium leading-snug text-ink">
                      {sessionPrimaryLine(session)}
                    </p>
                    {session.nextStep.trim().length > 0 && (
                      <p className="mt-1 break-words text-[12px] text-muted">
                        Next: {session.nextStep}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                      <span>{formatShortDate(session.dateKey, todayKey)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="timer-digits font-medium text-ink">
                        {formatMinutes(session.elapsedMinutes)}
                      </span>
                      {session.partial && (
                        <span className="text-muted">partial</span>
                      )}
                      {session.tag && (
                        <span
                          className="rounded-pill px-2.5 py-0.5 text-[12px] font-medium text-sage-text"
                          style={{ backgroundColor: 'var(--bg-sage-soft)' }}
                        >
                          {session.tag}
                        </span>
                      )}
                      {session.feltHardToStart && (
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-sage-text">
                          <Feather className="h-3 w-3" aria-hidden="true" />
                          <span>hard start</span>
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab 2: I did it anyway */}
        {activeTab === 'effort' && (
          <div
            role="tabpanel"
            aria-label="I did it anyway"
            className="flex flex-col gap-2.5"
          >
            {effortVault.length === 0 ? (
              <div className="glass-surface flex flex-col items-center gap-2 rounded-inner px-5 py-7 text-center">
                <Feather
                  className="h-5 w-5 text-sage-text"
                  aria-hidden="true"
                />
                <p className="max-w-[240px] text-[14px] text-muted">
                  {COPY.emptyEffortVault}
                </p>
              </div>
            ) : (
              <>
                <p className="px-1 text-[13px] text-muted">
                  Quiet proof that you started even when it felt heavy.
                </p>
                <ul className="flex flex-col gap-2.5">
                  {effortVault.map((session) => (
                    <li
                      key={session.id}
                      className="rounded-inner border border-border-soft bg-surface px-4 py-3 shadow-soft"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="break-words text-[14px] font-medium leading-snug text-ink">
                          {session.intention.trim() ||
                            session.note.trim() ||
                            'You showed up anyway'}
                        </p>
                        <span className="timer-digits shrink-0 rounded-pill px-2.5 py-0.5 text-[12px] font-semibold text-sage-text" style={{ backgroundColor: 'var(--bg-sage-soft)' }}>
                          {formatMinutes(session.elapsedMinutes)}
                        </span>
                      </div>
                      {session.note.trim().length > 0 &&
                        session.intention.trim().length > 0 && (
                          <p className="mt-1 text-[13px] text-muted">
                            {session.note}
                          </p>
                        )}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                        <span>{formatShortDate(session.dateKey, todayKey)}</span>
                        {session.tag && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{session.tag}</span>
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        {/* Tab 3: Saved thoughts */}
        {activeTab === 'thoughts' && (
          <div
            role="tabpanel"
            aria-label="Saved thoughts"
            className="flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between px-1 text-[12px] text-muted">
              <span>Max {MAX_KEPT_THOUGHTS} saved for today</span>
              <span className="timer-digits font-medium text-ink">
                {keptTodayCount} of {MAX_KEPT_THOUGHTS}
              </span>
            </div>

            {keptThoughts.length === 0 ? (
              <div className="glass-surface flex flex-col items-center gap-2 rounded-inner px-5 py-7 text-center">
                <Sparkles
                  className="h-5 w-5 text-sage-text"
                  aria-hidden="true"
                />
                <p className="max-w-[240px] text-[14px] text-muted">
                  {COPY.emptyThoughts}
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {keptThoughts.map((thought) => {
                  const isReleasing = releasingIds.has(thought.id);
                  return (
                    <li
                      key={thought.id}
                      className={`rounded-inner border border-border-soft bg-surface px-4 py-3 shadow-soft transition-opacity duration-200 ${
                        isReleasing ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      <p className="break-words text-[14px] font-medium leading-snug text-ink">
                        {thought.text}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isReleasing}
                          onClick={() => onStartTwoMin(thought.text)}
                          className="inline-flex min-h-touch items-center gap-1.5 rounded-pill bg-sage px-4 font-display text-[12px] font-semibold text-on-sage shadow-pill transition-transform active:scale-95 disabled:opacity-50"
                        >
                          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Start 2m</span>
                        </button>
                        <button
                          type="button"
                          disabled={isReleasing}
                          onClick={() => handleLetGo(thought.id)}
                          className="inline-flex min-h-touch items-center rounded-pill border border-border-soft bg-canvas px-4 text-[12px] font-medium text-muted transition-colors hover:text-ink active:scale-95 disabled:opacity-50"
                        >
                          {COPY.thoughtLetGoButton}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export const ClarityDashboard = memo(ClarityDashboardInner);
