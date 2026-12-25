import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  QuietFocus,
  formatActiveSoundLabel,
  type QuietFocusProps,
} from '../components/QuietFocus';
import { ThoughtBoxDrawer, type ThoughtBoxDrawerProps } from '../components/ThoughtBoxDrawer';
import { ReturnGuardOverlay } from '../components/ReturnGuardOverlay';
import { clearBackHandlers, dispatchBackButton } from '../hooks/useBackButton';

afterEach(() => {
  cleanup();
  clearBackHandlers();
  vi.useRealTimers();
});

function renderQuietFocus(overrides: Partial<QuietFocusProps> = {}) {
  const props: QuietFocusProps = {
    theme: 'light',
    mode: 'timer',
    intention: 'Read 3 pages',
    remainingSeconds: 18 * 60 + 42,
    elapsedSeconds: 6 * 60 + 18,
    progress: 0.42,
    isPaused: false,
    soundLevels: { rain: 0.45, brown: 0, wind: 0.25, muted: false },
    reducedMotion: false,
    onTogglePause: vi.fn(),
    onFinishEarly: vi.fn(),
    onOpenSound: vi.fn(),
    onOpenThought: vi.fn(),
    onOpenUrgeWait: vi.fn(),
    ...overrides,
  };
  const utils = render(<QuietFocus {...props} />);
  return { ...utils, props };
}

function renderThoughtBox(overrides: Partial<ThoughtBoxDrawerProps> = {}) {
  const props: ThoughtBoxDrawerProps = {
    open: true,
    openCount: 1,
    antiCheckPrompt: true,
    reducedMotion: false,
    onClose: vi.fn(),
    onSaveThought: vi.fn(),
    ...overrides,
  };
  const utils = render(<ThoughtBoxDrawer {...props} />);
  return { ...utils, props };
}

describe('QuietFocus', () => {
  it('formats active sound pill labels cleanly', () => {
    expect(
      formatActiveSoundLabel({ rain: 0.4, brown: 0, wind: 0.2, muted: false }),
    ).toBe('soft rain · wind');
    expect(
      formatActiveSoundLabel({ rain: 0, brown: 0.5, wind: 0, muted: false }),
    ).toBe('brown noise');
    expect(
      formatActiveSoundLabel({ rain: 0.4, brown: 0.2, wind: 0.2, muted: true }),
    ).toBe('sound off');
    expect(
      formatActiveSoundLabel({ rain: 0, brown: 0, wind: 0, muted: false }),
    ).toBe('sound off');
  });

  it('renders focus header, sound pill, diorama, timer, anchor, whisper, and calm controls', () => {
    const { container, props } = renderQuietFocus();

    expect(screen.getByRole('heading', { name: 'deep focus' })).toBeTruthy();
    expect(screen.getByText('soft rain · wind')).toBeTruthy();
    expect(screen.getByText('fog clearing · 42%')).toBeTruthy();
    expect(screen.getByText('18:42')).toBeTruthy();
    expect(screen.getByText('Right now:')).toBeTruthy();
    expect(screen.getByText('Read 3 pages')).toBeTruthy();
    expect(
      screen.getByText('stay in the moment — your mind is clearing.'),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /sound settings/i }));
    expect(props.onOpenSound).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Pause Focus' }));
    expect(props.onTogglePause).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Finish early' }));
    expect(props.onFinishEarly).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /park a thought/i }));
    expect(props.onOpenThought).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /90s urge wait/i }));
    expect(props.onOpenUrgeWait).toHaveBeenCalledTimes(1);

    const html = container.innerHTML.toLowerCase();
    expect(html).not.toContain('#000000');
    expect(html).not.toContain('#ef4444');
    expect(html).not.toContain('#ff0000');
  });

  it('renders mode-specific labels, paused Resume state, and hides empty anchor', () => {
    const { rerender, props } = renderQuietFocus({
      mode: 'starter',
      intention: '   ',
      isPaused: true,
      soundLevels: { rain: 0, brown: 0, wind: 0, muted: true },
    });

    expect(screen.getByRole('heading', { name: 'just 2 minutes' })).toBeTruthy();
    expect(screen.getByText('sound off')).toBeTruthy();
    expect(screen.queryByText('Right now:')).toBeNull();
    expect(screen.getByRole('button', { name: 'Resume' })).toBeTruthy();

    rerender(<QuietFocus {...props} mode="stopwatch" elapsedSeconds={125} />);
    expect(screen.getByRole('heading', { name: 'calm stopwatch' })).toBeTruthy();
    expect(screen.getByText('counting up calmly')).toBeTruthy();
    expect(screen.getByText('02:05')).toBeTruthy();

    rerender(<QuietFocus {...props} mode="mvd" />);
    expect(screen.getByRole('heading', { name: 'bad-day minimum' })).toBeTruthy();
  });

  it('binds C key to Thought Box only when not typing in an input or disabled', () => {
    const onOpenThought = vi.fn();
    const { rerender, props } = renderQuietFocus({ onOpenThought });

    fireEvent.keyDown(window, { key: 'c' });
    expect(onOpenThought).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'C', ctrlKey: true });
    expect(onOpenThought).toHaveBeenCalledTimes(1);

    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    fireEvent.keyDown(input, { key: 'c' });
    expect(onOpenThought).toHaveBeenCalledTimes(1);
    document.body.removeChild(input);

    rerender(<QuietFocus {...props} disableShortcuts onOpenThought={onOpenThought} />);
    fireEvent.keyDown(window, { key: 'c' });
    expect(onOpenThought).toHaveBeenCalledTimes(1);
  });
});

describe('ThoughtBoxDrawer', () => {
  it('saves thought, clears input, shows toast, and hides saved list', () => {
    vi.useFakeTimers();
    const { props } = renderThoughtBox({ openCount: 1 });

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(screen.queryByText('Already saved. You can trust it.')).toBeNull();

    const input = screen.getByPlaceholderText(
      'Write it down and hide it...',
    ) as HTMLInputElement;
    const submit = screen.getByRole('button', {
      name: 'Hide till end',
    }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);

    fireEvent.change(input, { target: { value: '  Buy oat milk  ' } });
    fireEvent.click(submit);

    expect(props.onSaveThought).toHaveBeenCalledWith('Buy oat milk');
    expect(input.value).toBe('');
    expect(screen.getByText('Saved safely till later.')).toBeTruthy();
    // Never displays the saved thought text inside the active drawer
    expect(screen.queryByText('Buy oat milk')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.queryByText('Saved safely till later.')).toBeNull();
  });

  it('shows warm trust cue only when openCount >= 2 and antiCheckPrompt is true', () => {
    const { rerender, props } = renderThoughtBox({
      openCount: 2,
      antiCheckPrompt: true,
    });
    expect(screen.getByText('Already saved. You can trust it.')).toBeTruthy();

    rerender(
      <ThoughtBoxDrawer {...props} openCount={3} antiCheckPrompt={false} />,
    );
    expect(screen.queryByText('Already saved. You can trust it.')).toBeNull();
  });

  it('closes on Escape, backdrop tap, close button, and hardware back button', () => {
    const onClose = vi.fn();
    renderThoughtBox({ onClose });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    const presentation = screen.getByRole('presentation');
    fireEvent.click(presentation.firstElementChild as Element);
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: 'Close thought box' }));
    expect(onClose).toHaveBeenCalledTimes(3);

    expect(dispatchBackButton()).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(4);
  });
});

describe('ReturnGuardOverlay', () => {
  it('renders soft frosted reminder and handles Return button and back press', () => {
    const onReturn = vi.fn();
    const { container, rerender } = render(
      <ReturnGuardOverlay open={false} onReturn={onReturn} />,
    );
    expect(screen.queryByRole('dialog')).toBeNull();

    rerender(<ReturnGuardOverlay open onReturn={onReturn} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(
      screen.getByText('Stay in the moment — your mind is clearing.'),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Return' }));
    expect(onReturn).toHaveBeenCalledTimes(1);

    expect(dispatchBackButton()).toBe(true);
    expect(onReturn).toHaveBeenCalledTimes(2);

    const html = container.innerHTML.toLowerCase();
    expect(html).not.toContain('#000000');
    expect(html).not.toContain('#ef4444');
    expect(html).not.toContain('#ff0000');
  });
});
