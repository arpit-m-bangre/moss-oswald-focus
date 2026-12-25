import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MindfulBreath,
  getBreathPhaseCue,
  getBubbleScale,
  getDefaultBreathDuration,
  type MindfulBreathProps,
} from '../components/MindfulBreath';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderMindfulBreath(overrides: Partial<MindfulBreathProps> = {}) {
  const props: MindfulBreathProps = {
    theme: 'light',
    purpose: 'arrive',
    breathMode: 'calm',
    onBreathModeChange: vi.fn(),
    onComplete: vi.fn(),
    onSkip: vi.fn(),
    ...overrides,
  };
  const utils = render(<MindfulBreath {...props} />);
  return { ...utils, props };
}

describe('MindfulBreath helpers', () => {
  it('maps default durations and calm/stress phase cues cleanly', () => {
    expect(getDefaultBreathDuration('arrive')).toBe(30);
    expect(getDefaultBreathDuration('urge')).toBe(90);
    expect(getDefaultBreathDuration('mvd')).toBe(180);
    expect(getDefaultBreathDuration('break')).toBe(300);

    expect(getBreathPhaseCue('calm', 'inhale')).toBe('Inhale · 4s');
    expect(getBreathPhaseCue('calm', 'hold')).toBe('Hold · 4s');
    expect(getBreathPhaseCue('calm', 'exhale')).toBe('Exhale · 4s');

    expect(getBreathPhaseCue('stress', 'inhale')).toBe('Breathe in');
    expect(getBreathPhaseCue('stress', 'hold')).toBe('Tiny top-up');
    expect(getBreathPhaseCue('stress', 'exhale')).toBe('Long sigh out');

    expect(getBubbleScale('inhale', 0)).toBeCloseTo(0.92, 4);
    expect(getBubbleScale('inhale', 1)).toBeCloseTo(1.08, 4);
    expect(getBubbleScale('hold', 0.5)).toBeCloseTo(1.08, 4);
    expect(getBubbleScale('exhale', 1)).toBeCloseTo(0.92, 4);
  });
});

describe('MindfulBreath', () => {
  it('renders correct copy, countdowns, and primary button labels for all purposes', () => {
    const onBadDay = vi.fn();
    const { container, rerender, props } = renderMindfulBreath({
      purpose: 'arrive',
      onBadDay,
    });

    expect(screen.getByRole('heading', { name: 'take a breath' })).toBeTruthy();
    expect(screen.getByText('00:30')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Start Focus' })).toBeTruthy();
    const badDayBtn = screen.getByRole('button', { name: 'Bad day? Just 3 min' });
    fireEvent.click(badDayBtn);
    expect(onBadDay).toHaveBeenCalledTimes(1);

    rerender(<MindfulBreath {...props} purpose="break" onBadDay={onBadDay} />);
    expect(screen.getByRole('heading', { name: 'take a breath' })).toBeTruthy();
    expect(screen.getByText('05:00')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Resume' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Bad day? Just 3 min' })).toBeNull();

    rerender(<MindfulBreath {...props} purpose="urge" />);
    expect(screen.getByRole('heading', { name: 'ride the urge' })).toBeTruthy();
    expect(
      screen.getByText('Wait 90 sec with Oswald — most urges pass.'),
    ).toBeTruthy();
    expect(screen.getByText('01:30')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Done' })).toBeTruthy();

    rerender(<MindfulBreath {...props} purpose="mvd" />);
    expect(
      screen.getByRole('heading', { name: 'easy 3-minute reset' }),
    ).toBeTruthy();
    expect(screen.getByText('03:00')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Done' })).toBeTruthy();

    const html = container.innerHTML.toLowerCase();
    expect(html).not.toContain('#000000');
    expect(html).not.toContain('#ef4444');
    expect(html).not.toContain('#ff0000');
  });

  it('cycles through exact Calm 4-4-4 and Quick stress phases and switches modes', () => {
    vi.useFakeTimers();
    const onBreathModeChange = vi.fn();
    const { rerender, props } = renderMindfulBreath({
      breathMode: 'calm',
      onBreathModeChange,
      purpose: 'urge',
    });

    expect(screen.getByText('Inhale · 4s')).toBeTruthy();
    expect(screen.getByText('Inhale 4s · Hold 4s · Exhale 4s')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText('Hold · 4s')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText('Exhale · 4s')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Quick stress' }));
    expect(onBreathModeChange).toHaveBeenCalledWith('stress');

    rerender(<MindfulBreath {...props} breathMode="stress" />);
    expect(screen.getByText('Breathe in')).toBeTruthy();
    expect(screen.getByText('In 2s · Top-up 1s · Out 6s')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText('Tiny top-up')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('Long sigh out')).toBeTruthy();
  });

  it('switches cleanly to a calm circular SVG progress ring when reducedMotion is ON', () => {
    vi.useFakeTimers();
    const { rerender, props } = renderMindfulBreath({
      reducedMotion: false,
      purpose: 'arrive',
    });

    expect(screen.getByTestId('breath-bubble').getAttribute('data-motion')).toBe(
      'animated',
    );
    expect(screen.getByTestId('breath-bubble-shell')).toBeTruthy();
    expect(screen.queryByRole('progressbar', { name: 'Breath progress' })).toBeNull();

    rerender(<MindfulBreath {...props} reducedMotion />);

    expect(screen.getByTestId('breath-bubble').getAttribute('data-motion')).toBe(
      'reduced',
    );
    expect(screen.queryByTestId('breath-bubble-shell')).toBeNull();
    expect(screen.getByRole('progressbar', { name: 'Breath progress' })).toBeTruthy();
  });

  it('fires onCueChange only when soft chime & buzz toggle is enabled', () => {
    vi.useFakeTimers();
    const onCueChange = vi.fn();
    renderMindfulBreath({
      breathMode: 'calm',
      purpose: 'urge',
      onCueChange,
    });

    // Initial inhale fires once
    expect(onCueChange).toHaveBeenCalledTimes(1);
    expect(onCueChange).toHaveBeenLastCalledWith(
      'inhale',
      expect.objectContaining({ mode: 'calm', durationSec: 4 }),
    );

    // Mute cues via toggle pill
    const toggle = screen.getByRole('button', { name: 'Soft chime & buzz' });
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Cues muted' })).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(onCueChange).toHaveBeenCalledTimes(1);

    // Re-enable cues and verify next phase emits
    fireEvent.click(screen.getByRole('button', { name: 'Cues muted' }));
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(onCueChange).toHaveBeenCalledTimes(2);
    expect(onCueChange).toHaveBeenLastCalledWith(
      'exhale',
      expect.objectContaining({ mode: 'calm', durationSec: 4 }),
    );
  });

  it('auto-completes once at zero, supports skip, and routes primary click cleanly', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const onSkip = vi.fn();
    const { unmount } = renderMindfulBreath({
      purpose: 'urge',
      durationSeconds: 5,
      onComplete,
      onSkip,
    });

    fireEvent.click(screen.getByRole('button', { name: 'or skip breath' }));
    expect(onSkip).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(5200);
    });
    expect(screen.getByText('00:00')).toBeTruthy();
    expect(screen.getByText('Gentle breath complete')).toBeTruthy();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({
      purpose: 'urge',
      elapsedSeconds: 5,
      completed: true,
    });

    // Extra time must not double-fire
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
    unmount();

    const onEarlyComplete = vi.fn();
    renderMindfulBreath({
      purpose: 'mvd',
      onComplete: onEarlyComplete,
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(onEarlyComplete).toHaveBeenCalledTimes(1);
    expect(onEarlyComplete).toHaveBeenCalledWith({
      purpose: 'mvd',
      elapsedSeconds: 3,
      completed: false,
    });
  });
});
