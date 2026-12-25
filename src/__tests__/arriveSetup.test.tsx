import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArriveSetup, type ArriveSetupProps } from '../components/ArriveSetup';

afterEach(() => {
  cleanup();
});

function renderArriveSetup(overrides: Partial<ArriveSetupProps> = {}) {
  const props: ArriveSetupProps = {
    theme: 'light',
    onToggleTheme: vi.fn(),
    defaultMinutes: 25,
    lastNextStep: '',
    reducedMotion: false,
    onStart: vi.fn(),
    onQuickStart: vi.fn(),
    onArriveBreath: vi.fn(),
    onMinutesChange: vi.fn(),
    ...overrides,
  };
  const utils = render(<ArriveSetup {...props} />);
  return { ...utils, props };
}

describe('ArriveSetup', () => {
  it('renders header copy, setup diorama, dial, presets, and zero harsh colors', () => {
    const { container } = renderArriveSetup();

    expect(screen.getByText('oswald · focus')).toBeTruthy();
    expect(screen.getByText('help oswald clear the fog')).toBeTruthy();
    expect(screen.getByText('25:00')).toBeTruthy();
    expect(screen.getByPlaceholderText('One small step...')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Start Focus' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /2m quick start/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /30s arrive breath/i })).toBeTruthy();

    const html = container.innerHTML.toLowerCase();
    expect(html).not.toContain('#000000');
    expect(html).not.toContain('#ef4444');
    expect(html).not.toContain('#ff0000');
  });

  it('toggles theme with accessible label and state', () => {
    const onToggleTheme = vi.fn();
    const { rerender, props } = renderArriveSetup({
      theme: 'light',
      onToggleTheme,
    });

    const btn = screen.getByRole('button', { name: 'Switch to dark mode' });
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(btn);
    expect(onToggleTheme).toHaveBeenCalledTimes(1);

    rerender(<ArriveSetup {...props} theme="dark" />);
    const darkBtn = screen.getByRole('button', { name: 'Switch to bright mode' });
    expect(darkBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('supports 1-tap Fog Energy Check pills mapping to 5m, 15m, 25m', () => {
    const { props } = renderArriveSetup();

    fireEvent.click(screen.getByRole('button', { name: /Very foggy/i }));
    expect(screen.getByText('05:00')).toBeTruthy();
    expect(props.onMinutesChange).toHaveBeenLastCalledWith(5);

    fireEvent.click(screen.getByRole('button', { name: /A little/i }));
    expect(screen.getByText('15:00')).toBeTruthy();
    expect(props.onMinutesChange).toHaveBeenLastCalledWith(15);

    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    expect(screen.getByText('25:00')).toBeTruthy();
    expect(props.onMinutesChange).toHaveBeenLastCalledWith(25);

    fireEvent.click(screen.getByRole('button', { name: 'Start Focus' }));
    expect(props.onStart).toHaveBeenCalledWith({
      mode: 'timer',
      minutes: 25,
      intention: '',
      energy: 'clear',
      feltHardToStart: false,
    });
  });

  it('switches presets, custom inline stepper (1–180), and stopwatch mode', () => {
    const { props } = renderArriveSetup();

    fireEvent.click(screen.getByRole('button', { name: '45 minutes' }));
    expect(screen.getByText('45:00')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '60 minutes' }));
    expect(screen.getByText('60:00')).toBeTruthy();

    // Custom stepper
    fireEvent.click(screen.getByRole('button', { name: 'Custom duration' }));
    const input = screen.getByLabelText('Custom minutes value') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '200' } });
    fireEvent.blur(input);
    expect(input.value).toBe('180');
    expect(screen.getByText('180:00')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Decrease minutes' }));
    expect(screen.getByText('179:00')).toBeTruthy();

    fireEvent.change(input, { target: { value: '0' } });
    fireEvent.blur(input);
    expect(input.value).toBe('1');
    expect(screen.getByText('01:00')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Increase minutes' }));
    expect(screen.getByText('02:00')).toBeTruthy();

    // Stopwatch
    fireEvent.click(screen.getByRole('button', { name: 'Stopwatch mode' }));
    expect(screen.getByText('stopwatch')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Start Focus' }));
    expect(props.onStart).toHaveBeenLastCalledWith({
      mode: 'stopwatch',
      minutes: 0,
      intention: '',
      energy: null,
      feltHardToStart: false,
    });
  });

  it('pre-fills lastNextStep, clears with X button, and allows blank start', () => {
    const { props } = renderArriveSetup({ lastNextStep: 'Read 3 pages' });

    const input = screen.getByPlaceholderText('One small step...') as HTMLInputElement;
    expect(input.value).toBe('Read 3 pages');

    const clearBtn = screen.getByRole('button', { name: 'Clear step' });
    fireEvent.click(clearBtn);
    expect(input.value).toBe('');
    expect(screen.queryByRole('button', { name: 'Clear step' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Start Focus' }));
    expect(props.onStart).toHaveBeenCalledWith({
      mode: 'timer',
      minutes: 25,
      intention: '',
      energy: null,
      feltHardToStart: false,
    });
  });

  it('syncs updated lastNextStep prop when saved after a session', () => {
    const { rerender, props } = renderArriveSetup({ lastNextStep: 'Old step' });
    const input = screen.getByPlaceholderText('One small step...') as HTMLInputElement;
    expect(input.value).toBe('Old step');

    rerender(<ArriveSetup {...props} lastNextStep="New next step" />);
    expect(input.value).toBe('New next step');
  });

  it('toggles accessible hard-start switch and fires quick start and arrive breath', () => {
    const { props } = renderArriveSetup();

    const input = screen.getByPlaceholderText('One small step...');
    fireEvent.change(input, { target: { value: '  Open notebook  ' } });

    const toggle = screen.getByRole('switch', { name: 'This felt hard to start' });
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: /2m quick start/i }));
    expect(props.onQuickStart).toHaveBeenCalledWith({
      mode: 'starter',
      minutes: 2,
      intention: 'Open notebook',
      energy: null,
      feltHardToStart: true,
    });

    fireEvent.click(screen.getByRole('button', { name: /30s arrive breath/i }));
    expect(props.onArriveBreath).toHaveBeenCalledTimes(1);
  });
});
