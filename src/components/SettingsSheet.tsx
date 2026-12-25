import {
  memo,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import {
  Check,
  Download,
  Moon,
  ShieldCheck,
  Sun,
  Upload,
  Wind,
  X,
} from 'lucide-react';
import {
  COPY,
  DAILY_GOAL_OPTIONS,
  DEFAULT_DAILY_GOAL_MINUTES,
} from '../constants';
import { useBackButton } from '../hooks/useBackButton';
import { exportBackupJson, parseAndValidateBackup } from '../storage/backup';
import { localDateKey, type SettingsPatch } from '../storage/store';
import type { AppStateData } from '../types';

export interface SettingsSheetProps {
  open: boolean;
  data: AppStateData;
  dailyGoalMinutes?: number;
  reducedMotion?: boolean;
  onClose: () => void;
  onUpdateSettings: (patch: SettingsPatch) => void;
  onRestoreData: (nextData: AppStateData) => void;
}

interface BackupStatus {
  kind: 'success' | 'error';
  text: string;
}

function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Read failed'));
    reader.readAsText(file);
  });
}

function ToggleRow({
  label,
  hint,
  checked,
  reducedMotion,
  icon,
  onToggle,
}: {
  label: string;
  hint: string;
  checked: boolean;
  reducedMotion: boolean;
  icon: React.ReactNode;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-inner border border-border-soft px-3.5 py-2.5 text-left transition-colors"
      style={{ backgroundColor: 'var(--bg-surface-soft)' }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border border-border-soft bg-canvas text-sage-text"
        >
          {icon}
        </span>
        <div className="min-w-0">
          <span className="block text-[14px] font-semibold text-ink">
            {label}
          </span>
          <span className="block text-[12px] leading-snug text-muted">
            {hint}
          </span>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-pill border border-border-soft transition-colors duration-200"
        style={{
          backgroundColor: checked
            ? 'var(--accent-sage)'
            : 'var(--border-strong)',
        }}
      >
        <span
          className={`inline-block h-5 w-5 rounded-pill shadow-pill ${
            reducedMotion ? '' : 'transition-transform duration-200 ease-out'
          }`}
          style={{
            backgroundColor: 'var(--bg-surface)',
            transform: checked ? 'translateX(24px)' : 'translateX(4px)',
          }}
        />
      </span>
    </button>
  );
}

/**
 * Accessible Settings & Backup bottom sheet.
 * Includes Bright/Dark mode, Less motion, Trust my first check, Daily calm goal,
 * offline JSON backup download + validated restore, and warm privacy note.
 */
function SettingsSheetInner({
  open,
  data,
  dailyGoalMinutes = DEFAULT_DAILY_GOAL_MINUTES,
  reducedMotion = false,
  onClose,
  onUpdateSettings,
  onRestoreData,
}: SettingsSheetProps) {
  const titleId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupStatus, setBackupStatus] = useState<BackupStatus | null>(null);

  const isDark = data.settings.theme === 'dark';

  useBackButton(() => {
    onClose();
    return true;
  }, open);

  useEffect(() => {
    if (!open) {
      setBackupStatus(null);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleExportBackup = () => {
    try {
      const json = exportBackupJson(data);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `oswald-focus-backup-${localDateKey()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setBackupStatus({ kind: 'success', text: COPY.backupSaved });
    } catch {
      setBackupStatus({
        kind: 'error',
        text: 'Could not save the backup file here. Please try again.',
      });
    }
  };

  const handleTriggerRestore = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const raw = await readFileAsText(file);
      const result = parseAndValidateBackup(raw);
      if (!result.ok) {
        setBackupStatus({ kind: 'error', text: result.error });
        return;
      }
      onRestoreData(result.data);
      setBackupStatus({ kind: 'success', text: COPY.backupRestored });
    } catch {
      setBackupStatus({ kind: 'error', text: COPY.backupInvalidJson });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="presentation"
    >
      {/* Backdrop — tap to close */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 ${reducedMotion ? '' : 'animate-fade-in'}`}
        style={{
          backgroundColor: 'rgba(15, 21, 23, 0.38)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
      />

      {/* Rounded bottom sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[24px] border border-border-soft bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] shadow-soft sm:rounded-card ${
          reducedMotion ? '' : 'animate-sheet-in'
        }`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-pill"
          style={{ backgroundColor: 'var(--border-strong)' }}
        />

        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2
              id={titleId}
              className="font-display text-[19px] font-semibold leading-tight text-ink"
            >
              Settings
            </h2>
            <p className="mt-0.5 text-[12px] text-muted">
              Make this space feel gentle on your eyes.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-11 w-11 min-h-touch min-w-touch shrink-0 items-center justify-center rounded-pill border border-border-soft text-muted transition-colors hover:text-ink active:scale-95"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Toggles */}
        <div className="flex flex-col gap-2.5">
          <ToggleRow
            label="Dark mode"
            hint={isDark ? 'Midnight Park' : 'Morning Meadow'}
            checked={isDark}
            reducedMotion={reducedMotion}
            icon={
              isDark ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )
            }
            onToggle={() =>
              onUpdateSettings({ theme: isDark ? 'light' : 'dark' })
            }
          />

          <ToggleRow
            label="Less motion"
            hint="Pause floating mist, sparkles, and scaling"
            checked={data.settings.reducedMotion}
            reducedMotion={reducedMotion}
            icon={<Wind className="h-4 w-4" />}
            onToggle={() =>
              onUpdateSettings({
                reducedMotion: !data.settings.reducedMotion,
              })
            }
          />

          <ToggleRow
            label="Trust my first check"
            hint={COPY.alreadySaved}
            checked={data.settings.trustReminderEnabled}
            reducedMotion={reducedMotion}
            icon={<ShieldCheck className="h-4 w-4" />}
            onToggle={() =>
              onUpdateSettings({
                trustReminderEnabled: !data.settings.trustReminderEnabled,
              })
            }
          />
        </div>

        {/* Daily calm goal */}
        <div className="mt-5">
          <p className="mb-2 text-[13px] font-semibold text-ink">
            Daily calm goal
          </p>
          <div
            role="group"
            aria-label="Daily calm goal"
            className="grid grid-cols-4 gap-2"
          >
            {DAILY_GOAL_OPTIONS.map((minutes) => {
              const selected = dailyGoalMinutes === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onUpdateSettings({ dailyGoalMinutes: minutes })}
                  className={`timer-digits flex min-h-touch items-center justify-center rounded-pill border text-[13px] font-semibold transition-[transform,background-color,border-color,color,box-shadow] active:scale-95 ${
                    selected
                      ? 'border-transparent bg-sage text-on-sage shadow-pill'
                      : 'border-border-soft bg-canvas text-ink hover:border-border-strong'
                  }`}
                >
                  {minutes}m
                </button>
              );
            })}
          </div>
        </div>

        {/* Backup & Restore */}
        <div className="mt-5 border-t border-border-soft pt-4">
          <p className="mb-2.5 text-[13px] font-semibold text-ink">
            Offline backup
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-pill border border-border-soft bg-canvas px-3 py-2 text-center text-[13px] font-semibold leading-tight text-ink transition-[transform,border-color] hover:border-border-strong active:scale-95"
            >
              <Download className="h-4 w-4 shrink-0 text-sage-text" aria-hidden="true" />
              <span>Save backup file</span>
            </button>

            <button
              type="button"
              onClick={handleTriggerRestore}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-pill border border-border-soft bg-canvas px-3 py-2 text-center text-[13px] font-semibold leading-tight text-ink transition-[transform,border-color] hover:border-border-strong active:scale-95"
            >
              <Upload className="h-4 w-4 shrink-0 text-sage-text" aria-hidden="true" />
              <span>Restore backup</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            aria-label="Choose backup JSON file"
            className="hidden"
          />

          {backupStatus && (
            <p
              role="status"
              aria-live="polite"
              className="mt-3 inline-flex w-full items-center gap-2 rounded-inner border border-border-soft px-3.5 py-2.5 text-[13px] font-medium text-ink"
              style={{
                backgroundColor:
                  backupStatus.kind === 'success'
                    ? 'var(--bg-sage-soft)'
                    : 'var(--bg-surface-soft)',
              }}
            >
              {backupStatus.kind === 'success' && (
                <Check
                  className="h-4 w-4 shrink-0 text-sage-text"
                  aria-hidden="true"
                />
              )}
              <span>{backupStatus.text}</span>
            </p>
          )}
        </div>

        {/* Warm privacy line */}
        <div className="mt-5 border-t border-border-soft pt-3.5 text-center">
          <p className="text-[12px] font-medium text-ink">
            Saved only on your phone. No login, no ads, no tracking.
          </p>
          <p className="mt-1.5 text-[12px] leading-snug text-muted">
            {COPY.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}

export const SettingsSheet = memo(SettingsSheetInner);
