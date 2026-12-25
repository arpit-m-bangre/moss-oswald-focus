import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SoundMixerSheet,
  type SoundMixerSheetProps,
} from '../components/SoundMixerSheet';
import {
  MemoryCompleteModal,
  type MemoryCompleteModalProps,
} from '../components/MemoryCompleteModal';
import { BODY_CHECK_CUES } from '../constants';
import { clearBackHandlers, dispatchBackButton } from '../hooks/useBackButton';
import type { ParkedThought } from '../types';

afterEach(() => {
  cleanup();
  clearBackHandlers();
  vi.useRealTimers();
});

function makeThought(id: string, text: string): ParkedThought {
  return {
    id,
    text,
    createdAt: '2026-12-25T14:00:00.000Z',
    dateKey: '2026-12-25',
    status: 'parked',
  };
}

function renderSoundMixer(overrides: Partial<SoundMixerSheetProps> = {}) {
  const props: SoundMixerSheetProps = {
    open: true,
    levels: { rain: 0.45, brown: 0.25, wind: 0.2, muted: false },
    reducedMotion: false,
    onClose: vi.fn(),
    onChangeChannel: vi.fn(),
    onToggleMute: vi.fn(),
    onSelectPreset: vi.fn(),
    ...overrides,
  };
  const utils = render(<SoundMixerSheet {...props} />);
  return { ...utils, props };
}

function renderMemoryModal(overrides: Partial<MemoryCompleteModalProps> = {}) {
  const props: MemoryCompleteModalProps = {
    open: true,
    elapsedMinutes: 25,
    partial: false,
    unlockedCharmIds: [],
    parkedThoughts: [],
    keptCount: 0,
    initialTag: null,
    initialNextStep: '',
    reducedMotion: false,
    onSave: vi.fn(),
    onSkip: vi.fn(),
    onTriageThought: vi.fn(),
    ...overrides,
  };
  const utils = render(<MemoryCompleteModal {...props} />);
  return { ...utils, props };
}

describe('SoundMixerSheet', () => {
  it('renders 3 sliders, percentages, presets, mute pill, and offline caption', () => {
    const { container, props } = renderSoundMixer();

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');

    expect(screen.getByLabelText('Soft rain')).toBeTruthy();
    expect(screen.getByLabelText('Brown noise')).toBeTruthy();
    expect(screen.getByLabelText('Forest wind')).toBeTruthy();
    expect(screen.getByText('45%')).toBeTruthy();
    expect(screen.getByText('25%')).toBeTruthy();
    expect(screen.getByText('20%')).toBeTruthy();
    expect(screen.getByText('Calm mixes')).toBeTruthy();
    expect(screen.getByText('Works 100% offline')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Soft rain'), {
      target: { value: '70' },
    });
    expect(props.onChangeChannel).toHaveBeenCalledWith('rain', 0.7);

    fireEvent.click(screen.getByRole('button', { name: 'Mute all' }));
    expect(props.onToggleMute).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Deep Brown' }));
    expect(props.onSelectPreset).toHaveBeenCalledWith('deep-brown');

    const html = container.innerHTML.toLowerCase();
    expect(html).not.toContain('#000000');
    expect(html).not.toContain('#ef4444');
    expect(html).not.toContain('#ff0000');
  });

  it('closes via backdrop tap, Escape, close button, and Android back button', () => {
    const onClose = vi.fn();
    renderSoundMixer({ onClose });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    const presentation = screen.getByRole('presentation');
    fireEvent.click(presentation.firstElementChild as Element);
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: 'Close sound mixer' }));
    expect(onClose).toHaveBeenCalledTimes(3);

    expect(dispatchBackButton()).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(4);
  });

  it('highlights active preset and reflects muted state softly', () => {
    const { rerender, props } = renderSoundMixer({
      levels: { rain: 0.7, brown: 0.15, wind: 0.15, muted: false },
    });

    const calmRain = screen.getByRole('button', { name: 'Calm Rain' });
    expect(calmRain.getAttribute('aria-pressed')).toBe('true');

    rerender(
      <SoundMixerSheet
        {...props}
        levels={{ rain: 0.7, brown: 0.15, wind: 0.15, muted: true }}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Sound muted' }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByText('Tap to unmute your mix')).toBeTruthy();
  });
});

describe('MemoryCompleteModal', () => {
  it('shows full vs partial header copy, elapsed chip, and newly unlocked charm badges', () => {
    const { container, rerender, props } = renderMemoryModal({
      elapsedMinutes: 25,
      partial: false,
      unlockedCharmIds: ['bowler'],
    });

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(screen.getByText('You cleared the fog.')).toBeTruthy();
    expect(screen.getByText('25m')).toBeTruthy();
    expect(screen.getByText('New charm unlocked')).toBeTruthy();
    expect(screen.getByText('Bowler Hat')).toBeTruthy();

    rerender(
      <MemoryCompleteModal
        {...props}
        elapsedMinutes={11}
        partial
        unlockedCharmIds={[]}
      />,
    );
    expect(
      screen.getByText('Good enough counts — you showed up.'),
    ).toBeTruthy();
    expect(screen.getByText('11m')).toBeTruthy();
    expect(screen.queryByText('New charm unlocked')).toBeNull();

    const html = container.innerHTML.toLowerCase();
    expect(html).not.toContain('#000000');
    expect(html).not.toContain('#ef4444');
    expect(html).not.toContain('#ff0000');
  });

  it('cycles 20s body check chip and saves note, tag, and next step bookmark', () => {
    const { props } = renderMemoryModal({
      initialNextStep: 'Open chapter 3',
    });

    const bodyCheckBtn = screen.getByRole('button', {
      name: /20s body check/i,
    });
    expect(bodyCheckBtn.textContent).toContain(BODY_CHECK_CUES[0]);
    fireEvent.click(bodyCheckBtn);
    expect(bodyCheckBtn.textContent).toContain(BODY_CHECK_CUES[1]);

    const noteInput = screen.getByLabelText(
      'Write one thing you finished, learned, or noticed.',
    ) as HTMLInputElement;
    const nextStepInput = screen.getByLabelText(
      'Where should I start next time?',
    ) as HTMLInputElement;
    expect(nextStepInput.value).toBe('Open chapter 3');

    fireEvent.change(noteInput, { target: { value: '  Finished summary  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Study' }));
    fireEvent.change(nextStepInput, { target: { value: '  Draft outline  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save note' }));

    expect(props.onSave).toHaveBeenCalledWith({
      note: 'Finished summary',
      tag: 'Study',
      nextStep: 'Draft outline',
    });
  });

  it('supports Skip for now, Escape, and Android back button without losing minutes', () => {
    const onSkip = vi.fn();
    renderMemoryModal({ onSkip });

    fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }));
    expect(onSkip).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onSkip).toHaveBeenCalledTimes(2);

    expect(dispatchBackButton()).toBe(true);
    expect(onSkip).toHaveBeenCalledTimes(3);
  });

  it('enforces max 3 kept thoughts and fades out released thoughts', () => {
    vi.useFakeTimers();
    const thoughts = [
      makeThought('t1', 'Check mail'),
      makeThought('t2', 'Buy tea'),
    ];
    const onTriageThought = vi.fn();

    const { rerender, props } = renderMemoryModal({
      parkedThoughts: thoughts,
      keptCount: 3,
      onTriageThought,
    });

    expect(screen.getByText('You already saved 3 for today.')).toBeTruthy();
    const saveButtons = screen.getAllByRole('button', {
      name: 'Save for later',
    }) as HTMLButtonElement[];
    expect(saveButtons[0].disabled).toBe(true);
    expect(saveButtons[1].disabled).toBe(true);

    const letGoButtons = screen.getAllByRole('button', { name: 'Let go' });
    fireEvent.click(letGoButtons[0]);
    expect(onTriageThought).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(onTriageThought).toHaveBeenCalledWith('t1', 'letGo');
    expect(screen.queryByText('Check mail')).toBeNull();

    rerender(
      <MemoryCompleteModal
        {...props}
        parkedThoughts={[makeThought('t3', 'Water moss')]}
        keptCount={1}
        onTriageThought={onTriageThought}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save for later' }));
    expect(onTriageThought).toHaveBeenCalledWith('t3', 'keep');
  });
});
