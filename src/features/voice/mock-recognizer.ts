import type { VoiceErrorCode, VoiceHandlers, VoiceRecognizer, VoiceSession } from '@/features/voice/types';

const FINAL_TRANSCRIPT = 'Review Q3 design specifications';

/** Growing partial strings, timed to land at the offsets in the prototype's own script. */
const INTERIM_STEPS: [delayMs: number, text: string][] = [
  [625, 'Review'],
  [1250, 'Review Q3'],
  [1875, 'Review Q3 design'],
  [2500, FINAL_TRANSCRIPT],
];

const FINAL_DELAY_MS = 3500;

function messageFor(code: VoiceErrorCode): string {
  switch (code) {
    case 'permission-denied':
      return 'Microphone permission was denied.';
    case 'unavailable':
      return 'Voice input is not available on this device.';
    case 'no-speech':
      return "Didn't catch that — try again.";
    case 'network':
      return 'A network connection is needed for voice input.';
    case 'unknown':
      return 'Something went wrong.';
  }
}

// Dev-only toggle (M9.2) so every error state is reviewable without a real recognizer.
let devErrorOverride: VoiceErrorCode | null = null;

export function setMockVoiceError(code: VoiceErrorCode | null): void {
  devErrorOverride = code;
}

/**
 * Replays the prototype's own scripted timings — plain JavaScript, no native module, so
 * Expo Go keeps working through all of v1 (D-M11). The only implementation this repo ships;
 * the owner's real engine is registered separately in `index.ts`.
 */
export class MockVoiceRecognizer implements VoiceRecognizer {
  async isAvailable(): Promise<boolean> {
    return true;
  }

  async requestPermission(): Promise<boolean> {
    return true;
  }

  async start(handlers: VoiceHandlers): Promise<VoiceSession> {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    if (devErrorOverride) {
      const code = devErrorOverride;
      timers.push(
        setTimeout(() => {
          if (!cancelled) handlers.onError({ code, message: messageFor(code) });
        }, 300),
      );
    } else {
      for (const [delay, text] of INTERIM_STEPS) {
        timers.push(
          setTimeout(() => {
            if (!cancelled) handlers.onInterim(text);
          }, delay),
        );
      }
      timers.push(
        setTimeout(() => {
          if (!cancelled) handlers.onFinal(FINAL_TRANSCRIPT);
        }, FINAL_DELAY_MS),
      );
    }

    return {
      // The mock always runs to completion — nothing to distinguish stop() from waiting.
      stop: () => {},
      cancel: () => {
        cancelled = true;
        timers.forEach(clearTimeout);
      },
    };
  }
}
