import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { DesktopTopBar } from '../components/DesktopTopBar';
import { STORAGE_KEY, createInitialState } from '../constants';
import { parseAndValidateBackup } from '../storage/backup';

function mockDesktopMatchMedia(matches = true) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('min-width: 768px') ? matches : false,
      media: query,
      onchange: null,
      addEventListener: (_type: string, cb: (e: MediaQueryListEvent) => void) =>
        listeners.add(cb),
      removeEventListener: (_type: string, cb: (e: MediaQueryListEvent) => void) =>
        listeners.delete(cb),
      addListener: (cb: (e: MediaQueryListEvent) => void) => listeners.add(cb),
      removeListener: (cb: (e: MediaQueryListEvent) => void) => listeners.delete(cb),
      dispatchEvent: () => false,
    })),
  });
}

async function flushAsync() {
  await act(async () => {
    await Promise.resolve();
  });
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.dataset.theme = 'light';
  document.documentElement.classList.remove('dark', 'reduce-motion');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Desktop Top Bar & Layout Views', () => {
  it('renders DesktopTopBar controls and fires callbacks', () => {
    const onSelectFocus = vi.fn();
    const onSelectSound = vi.fn();
    const onSelectMoments = vi.fn();
    const onToggleLayout = vi.fn();
    const onToggleTheme = vi.fn();
    const onOpenSettings = vi.fn();

    render(
      <DesktopTopBar
        theme="light"
        activeTab="focus"
        layoutMode="sanctuary"
        onSelectFocus={onSelectFocus}
        onSelectSound={onSelectSound}
        onSelectMoments={onSelectMoments}
        onToggleLayout={onToggleLayout}
        onToggleTheme={onToggleTheme}
        onOpenSettings={onOpenSettings}
      />,
    );

    expect(screen.getByText('oswald · focus')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Focus' }));
    expect(onSelectFocus).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Sound' }));
    expect(onSelectSound).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Moments' }));
    expect(onSelectMoments).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Bento' }));
    expect(onToggleLayout).toHaveBeenCalledWith('bento');

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Open settings' }));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
  });

  it('switches between Simple Sanctuary and Bento workspace and persists desktopLayout', async () => {
    mockDesktopMatchMedia(true);
    render(<App />);
    await flushAsync();

    // Default desktop layout is Simple Sanctuary
    expect(
      screen.getByRole('button', { name: 'Simple' }).getAttribute('aria-pressed'),
    ).toBe('true');

    // Switch to Bento
    fireEvent.click(screen.getByRole('button', { name: 'Bento' }));
    await waitFor(() => {
      expect(screen.getByText('Ambient Soundscape')).toBeTruthy();
      expect(screen.getByText("Today's Clarity")).toBeTruthy();
      expect(screen.getByText('Moments & Latest Note')).toBeTruthy();
    });

    // Verify persisted in localStorage
    await waitFor(() => {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      expect(raw).toBeTruthy();
      const parsed = JSON.parse(raw ?? '{}');
      expect(parsed.settings?.desktopLayout).toBe('bento');
    });
  });

  it('wires Space (pause/resume) and C (catch thought) keyboard shortcuts on desktop focus', async () => {
    mockDesktopMatchMedia(true);
    render(<App />);
    await flushAsync();

    // Start focus from desktop Sanctuary
    fireEvent.click(screen.getByRole('button', { name: 'Start Focus' }));
    expect(screen.getByRole('button', { name: 'Pause Focus' })).toBeTruthy();

    // Space pauses active focus
    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(screen.getByRole('button', { name: 'Resume Focus' })).toBeTruthy();

    // Space resumes active focus
    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(screen.getByRole('button', { name: 'Pause Focus' })).toBeTruthy();

    // C opens Thought Box
    fireEvent.keyDown(window, { key: 'c' });
    expect(screen.getByRole('dialog', { name: 'Thought box' })).toBeTruthy();

    // Esc closes Thought Box
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Thought box' })).toBeNull();
  });

  it('keeps old backups without desktopLayout valid and preserves valid desktopLayout values', () => {
    const legacy = createInitialState();
    delete legacy.settings.desktopLayout;
    const legacyResult = parseAndValidateBackup(JSON.stringify(legacy));
    expect(legacyResult.ok).toBe(true);

    const bento = createInitialState();
    bento.settings.desktopLayout = 'bento';
    const bentoResult = parseAndValidateBackup(JSON.stringify(bento));
    expect(bentoResult.ok).toBe(true);
    if (bentoResult.ok) {
      expect(bentoResult.data.settings.desktopLayout).toBe('bento');
    }
  });
});
