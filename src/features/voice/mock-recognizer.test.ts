import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MockVoiceRecognizer, setMockVoiceError } from '@/features/voice/mock-recognizer';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  setMockVoiceError(null);
  vi.useRealTimers();
});

describe('MockVoiceRecognizer', () => {
  it('resolves isAvailable and requestPermission true', async () => {
    const recognizer = new MockVoiceRecognizer();
    await expect(recognizer.isAvailable()).resolves.toBe(true);
    await expect(recognizer.requestPermission()).resolves.toBe(true);
  });

  it('grows the interim text and finishes with onFinal at 3500ms', async () => {
    const recognizer = new MockVoiceRecognizer();
    const onInterim = vi.fn();
    const onFinal = vi.fn();

    await recognizer.start({ onInterim, onFinal, onError: vi.fn() });

    await vi.advanceTimersByTimeAsync(2500);
    expect(onInterim).toHaveBeenLastCalledWith('Review Q3 design specifications');
    expect(onFinal).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1000);
    expect(onFinal).toHaveBeenCalledWith('Review Q3 design specifications');
  });

  it('cancel() mid-session produces no subsequent handler call — never an onFinal after cancel', async () => {
    const recognizer = new MockVoiceRecognizer();
    const onInterim = vi.fn();
    const onFinal = vi.fn();

    const session = await recognizer.start({ onInterim, onFinal, onError: vi.fn() });

    await vi.advanceTimersByTimeAsync(1250);
    const callsBeforeCancel = onInterim.mock.calls.length;
    session.cancel();

    await vi.advanceTimersByTimeAsync(10_000);

    expect(onInterim.mock.calls.length).toBe(callsBeforeCancel);
    expect(onFinal).not.toHaveBeenCalled();
  });

  it('the dev error override fires onError instead of the happy path', async () => {
    setMockVoiceError('permission-denied');
    const recognizer = new MockVoiceRecognizer();
    const onError = vi.fn();
    const onFinal = vi.fn();

    await recognizer.start({ onInterim: vi.fn(), onFinal, onError });

    await vi.advanceTimersByTimeAsync(300);
    expect(onError).toHaveBeenCalledWith({
      code: 'permission-denied',
      message: 'Microphone permission was denied.',
    });

    await vi.advanceTimersByTimeAsync(10_000);
    expect(onFinal).not.toHaveBeenCalled();
  });
});
