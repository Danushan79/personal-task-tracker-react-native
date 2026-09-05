import { useRef, useState } from 'react';

import { recognizer } from '@/features/voice';
import type { VoiceError, VoiceSession, VoiceStatus } from '@/features/voice/types';

export interface UseVoiceCaptureOptions {
  /** Fired once with the final transcript (FR-5.4) — write it into the Title field. */
  onTranscript: (text: string) => void;
}

/**
 * Owns the state machine so components stay dumb. `toggle()` is the whole mic-button
 * contract: idle -> start; listening -> cancel without applying (FR-5.5); transcribing,
 * requesting-permission -> ignored.
 */
export function useVoiceCapture({ onTranscript }: UseVoiceCaptureOptions) {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [interimText, setInterimText] = useState('');
  const [error, setError] = useState<VoiceError | null>(null);
  const sessionRef = useRef<VoiceSession | null>(null);

  async function start() {
    setError(null);
    setInterimText('');
    setStatus('requesting-permission');

    try {
      const available = await recognizer.isAvailable();
      if (!available) {
        setStatus('error');
        setError({ code: 'unavailable', message: 'Voice input is not available on this device.' });
        return;
      }

      const granted = await recognizer.requestPermission();
      if (!granted) {
        setStatus('error');
        setError({ code: 'permission-denied', message: 'Microphone permission was denied.' });
        return;
      }

      setStatus('listening');
      let receivedInterim = false;

      const session = await recognizer.start({
        onInterim: (text) => {
          setInterimText(text);
          // The first partial result is the signal we've moved from capturing audio to
          // actively producing text — the recognizer interface has no separate event for it.
          if (!receivedInterim) {
            receivedInterim = true;
            setStatus('transcribing');
          }
        },
        onFinal: (text) => {
          sessionRef.current = null;
          setStatus('idle');
          setInterimText('');
          onTranscript(text);
        },
        onError: (voiceError) => {
          sessionRef.current = null;
          setStatus('error');
          setError(voiceError);
        },
      });

      sessionRef.current = session;
    } catch {
      setStatus('error');
      setError({ code: 'unknown', message: 'Something went wrong.' });
    }
  }

  function toggle() {
    if (status === 'idle' || status === 'error') {
      start();
      return;
    }

    if (status === 'listening') {
      sessionRef.current?.cancel();
      sessionRef.current = null;
      setStatus('idle');
      setInterimText('');
    }

    // 'transcribing' and 'requesting-permission': ignored, per the hook's contract.
  }

  function reset() {
    setStatus('idle');
    setError(null);
    setInterimText('');
  }

  return { status, interimText, error, toggle, reset };
}
