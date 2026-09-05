import {
  AudioModule,
  getRecordingPermissionsAsync,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
} from 'expo-audio';
import { Linking } from 'react-native';

import { ApiError } from '@/api/client';
import { voiceApi } from '@/api/voice.api';
import type {
  VoiceErrorCode,
  VoiceHandlers,
  VoiceRecognizer,
  VoiceSession,
} from '@/features/voice/types';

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

function errorCodeFor(error: unknown): VoiceErrorCode {
  if (error instanceof ApiError) {
    if (error.status === 0 || error.status === 408) return 'network';
    if (error.status === 422) return 'no-speech';
  }
  return 'unknown';
}

/**
 * Whisper needs a finished clip, and there's no on-device silence detection here — so a
 * spoken task simply gets this long to be said before capture auto-stops and uploads.
 * Tapping the mic again still cancels (FR-5.5, `use-voice-capture.ts`'s existing contract).
 */
const MAX_RECORDING_MS = 25_000;

/**
 * Records with `expo-audio` and transcribes server-side (Whisper, via `/voice/transcribe`).
 * Implements `VoiceRecognizer` exactly as specified in `README.md` — speech-to-text only.
 * What happens to the transcript afterwards (parsing it into a full task draft) is a
 * separate, task-domain concern layered on top in `src/hooks/use-voice-task-fill.ts`.
 */
export class RealVoiceRecognizer implements VoiceRecognizer {
  async isAvailable(): Promise<boolean> {
    return true;
  }

  async requestPermission(): Promise<boolean> {
    try {
      const current = await getRecordingPermissionsAsync();
      if (current.granted) return true;

      // Once the OS has permanently denied a permission (`canAskAgain: false` — typically
      // after one or two prior denials, especially common on Android), calling the request
      // API again is a silent no-op: no dialog, same result, forever. The only way forward
      // is the Settings app, so send the user there instead of repeating a dead end.
      if (!current.canAskAgain) {
        await Linking.openSettings();
        return false;
      }

      const { granted } = await requestRecordingPermissionsAsync();
      if (granted) {
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      }
      return granted;
    } catch {
      return false;
    }
  }

  async start(handlers: VoiceHandlers): Promise<VoiceSession> {
    // `AudioModule` is a native module loaded at runtime via `requireNativeModule` — its
    // shape isn't statically visible to eslint-plugin-import, only to the hand-written
    // types (which `tsc` already checks fine).
    // eslint-disable-next-line import/namespace
    const recorder = new AudioModule.AudioRecorder(RecordingPresets.HIGH_QUALITY);
    let cancelled = false;
    let finished = false;

    try {
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      handlers.onError({ code: 'unknown', message: messageFor('unknown') });
      return { stop: () => {}, cancel: () => {} };
    }

    async function finish(): Promise<void> {
      if (finished || cancelled) return;
      finished = true;
      clearTimeout(autoStopTimer);

      try {
        await recorder.stop();
      } catch {
        if (!cancelled) handlers.onError({ code: 'unknown', message: messageFor('unknown') });
        return;
      }
      if (cancelled) return;

      const uri = recorder.uri;
      if (!uri) {
        handlers.onError({ code: 'no-speech', message: messageFor('no-speech') });
        return;
      }

      // Batch STT has no interim results — this flips the UI into "Transcribing…" for the
      // upload/transcribe round trip without touching the frozen `useVoiceCapture` hook.
      handlers.onInterim('');

      try {
        const { text } = await voiceApi.transcribe(uri);
        if (!cancelled) handlers.onFinal(text);
      } catch (error) {
        if (cancelled) return;
        const code = errorCodeFor(error);
        handlers.onError({ code, message: messageFor(code) });
      }
    }

    const autoStopTimer = setTimeout(() => void finish(), MAX_RECORDING_MS);

    return {
      stop: () => {
        void finish();
      },
      cancel: () => {
        cancelled = true;
        clearTimeout(autoStopTimer);
        recorder.stop().catch(() => {});
      },
    };
  }
}
