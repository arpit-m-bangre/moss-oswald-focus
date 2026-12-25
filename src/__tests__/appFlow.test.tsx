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
import { COPY, STORAGE_KEY, createInitialState } from '../constants';
import { clearBackHandlers, dispatchBackButton } from '../hooks/useBackButton';
import { exportBackupJson } from '../storage/backup';
import { saveSession } from '../storage/store';

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.dataset.theme = 'light';
  document.documentElement.classList.remove('dark', 'reduce-motion');
});

afterEach(() => {
  cleanup();
  clearBackHandlers();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function flushAsync() {
  await act(async () => {
    await Promise.resolve();
  });
}

describe('Oswald Focus end-to-end app flow', () => {
  it('completes Setup -> Focus -> Thought -> Finish Early -> Save Note -> Clarity -> Settings', async () => {
    const { container } = render(<App />);
    await flushAsync();

    // 1. Setup screen & floating bottom pill nav visible
    expect(screen.getByText('oswald · focus')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeTruthy();

    // Fill intention & mark hard start
    fireEvent.change(screen.getByPlaceholderText('One small step...'), {
      target: { value: 'Read 3 pages calmly' },
    });
    fireEvent.click(
      screen.getByRole('switch', { name: 'This felt hard to start' }),
    );

    // 2. Start Focus — bottom pill nav gently hides during active focus
    const baseNow = Date.now();
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(baseNow);
    fireEvent.click(screen.getByRole('button', { name: 'Start Focus' }));
    expect(screen.getByText('deep focus')).toBeTruthy();
    expect(screen.getByText('Read 3 pages calmly')).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Main navigation' })).toBeNull();

    // Advance clock 2 calm minutes before catching thought & finishing early
    nowSpy.mockReturnValue(baseNow + 2 * 60_000);

    // 3. Catch thought via 'C' keyboard shortcut & hide it
    fireEvent.keyDown(window, { key: 'c' });
    expect(screen.getByRole('dialog', { name: 'Thought box' })).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText(COPY.thoughtPlaceholder), {
      target: { value: 'Reply to Maya later' },
    });
    fireEvent.click(screen.getByRole('button', { name: COPY.thoughtHideButton }));
    expect(screen.getByText('Saved safely till later.')).toBeTruthy();

    // Back button closes Thought Box first without leaving Focus
    act(() => {
      expect(dispatchBackButton()).toBe(true);
    });
    expect(screen.queryByRole('dialog', { name: 'Thought box' })).toBeNull();
    expect(screen.getByText('deep focus')).toBeTruthy();

    // 4. Finish Early -> Memory & Thought Triage modal
    fireEvent.click(screen.getByRole('button', { name: 'Finish early' }));
    expect(screen.getByText(COPY.goodEnough)).toBeTruthy();
    expect(screen.getByText('Reply to Maya later')).toBeTruthy();

    // Save parked thought for later (moves out of parked triage into kept thoughts)
    fireEvent.click(screen.getByRole('button', { name: COPY.thoughtKeepButton }));
    expect(screen.queryByText('Reply to Maya later')).toBeNull();

    // Save 1-line note, tag & next step
    fireEvent.change(screen.getByLabelText(COPY.notePrompt), {
      target: { value: 'Finished pages 1-3' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reading' }));
    fireEvent.change(screen.getByLabelText(COPY.nextStepPrompt), {
      target: { value: 'Read page 4' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save note' }));

    // 5. Clarity Dashboard reflects note, Moss Week, charms, Effort Vault & Saved thoughts
    await waitFor(() => {
      expect(screen.getByText('today · clarity')).toBeTruthy();
    });
    expect(screen.getByText('1 of 7 days')).toBeTruthy();
    expect(screen.getByText('Finished pages 1-3')).toBeTruthy();
    expect(screen.getByText('Next: Read page 4')).toBeTruthy();

    // Tap a charm to read its unlock description
    fireEvent.click(screen.getByRole('button', { name: 'Bowler Hat' }));
    expect(
      screen.getByText('You showed up for your first calm session.'),
    ).toBeTruthy();

    // Check 'I did it anyway' tab
    fireEvent.click(screen.getByRole('tab', { name: 'I did it anyway' }));
    expect(screen.getByText('Read 3 pages calmly')).toBeTruthy();

    // Check 'Saved thoughts' tab and 1-tap 'Start 2m'
    fireEvent.click(screen.getByRole('tab', { name: 'Saved thoughts' }));
    expect(screen.getByText('Reply to Maya later')).toBeTruthy();

    // 6. Open Settings sheet, toggle dark mode & daily goal, verify privacy line
    fireEvent.click(screen.getByRole('button', { name: 'Open settings' }));
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeTruthy();
    expect(
      screen.getByText(
        'Saved only on your phone. No login, no ads, no tracking.',
      ),
    ).toBeTruthy();

    const darkSwitch = screen.getByRole('switch', { name: /Dark mode/i });
    fireEvent.click(darkSwitch);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(screen.getByRole('switch', { name: /Less motion/i }));
    expect(document.documentElement.classList.contains('reduce-motion')).toBe(
      true,
    );

    fireEvent.click(screen.getByRole('button', { name: '60m' }));
    expect(
      screen.getByRole('button', { name: '60m' }).getAttribute('aria-pressed'),
    ).toBe('true');

    // Close settings with Back button
    act(() => {
      expect(dispatchBackButton()).toBe(true);
    });
    expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull();

    // Launch saved thought directly into 2m Focus
    fireEvent.click(screen.getByRole('button', { name: 'Start 2m' }));
    expect(screen.getByText('just 2 minutes')).toBeTruthy();
    expect(screen.getByText('Reply to Maya later')).toBeTruthy();

    const html = container.innerHTML.toLowerCase();
    expect(html).not.toContain('#000000');
    expect(html).not.toContain('#ef4444');
    expect(html).not.toContain('#ff0000');
  });

  it('opens SoundMixerSheet from bottom pill nav and restores validated backups', async () => {
    const seeded = saveSession(createInitialState(), {
      startedAt: '2026-12-25T10:00:00.000Z',
      endedAt: '2026-12-25T10:25:00.000Z',
      mode: 'timer',
      targetMinutes: 25,
      elapsedMinutes: 25,
      completed: true,
      intention: 'Restored session',
      note: 'Restored calm note',
      tag: 'Study',
    }).data;
    const validJson = exportBackupJson(seeded);

    render(<App />);
    await flushAsync();

    // Bottom pill Sound opens SoundMixerSheet
    fireEvent.click(screen.getByRole('button', { name: 'Sound' }));
    expect(screen.getByRole('dialog', { name: 'Calm sounds' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Close sound mixer' }));

    // Navigate to Moments and open Settings
    fireEvent.click(screen.getByRole('button', { name: 'Moments' }));
    fireEvent.click(screen.getByRole('button', { name: 'Open settings' }));

    const fileInput = screen.getByLabelText(
      'Choose backup JSON file',
    ) as HTMLInputElement;

    // Invalid backup shows friendly error without crashing
    const badFile = new File(['{not valid'], 'bad.json', {
      type: 'application/json',
    });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.getByText(COPY.backupInvalidJson)).toBeTruthy();
    });

    // Valid backup restores notes and persists to localStorage
    const goodFile = new File([validJson], 'backup.json', {
      type: 'application/json',
    });
    fireEvent.change(fileInput, { target: { files: [goodFile] } });
    await waitFor(() => {
      expect(screen.getByText(COPY.backupRestored)).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Close settings' }));
    expect(screen.getByText('Restored calm note')).toBeTruthy();

    await waitFor(() => {
      const persisted = window.localStorage.getItem(STORAGE_KEY);
      expect(persisted).toContain('Restored calm note');
    });
  });

  it('hides bottom pill nav during breath and supports Bad day 3 min flow', async () => {
    render(<App />);
    await flushAsync();

    fireEvent.click(screen.getByRole('button', { name: 'Bad day? Just 3 min' }));
    expect(screen.getByText('easy 3-minute reset')).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Main navigation' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'or skip breath' }));
    expect(screen.getByText('oswald · focus')).toBeTruthy();
  });
});
