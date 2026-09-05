import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { voiceApi } from '@/api/voice.api';
import { useVoiceCapture } from '@/features/voice/use-voice-capture';
import type { VoiceError, VoiceStatus } from '@/features/voice/types';
import type { ParsedTaskDraft } from '@/types/api';

export type VoiceTaskFillStatus = VoiceStatus | 'filling';

export interface UseVoiceTaskFillOptions {
  /** Fired once with a full task draft — either AI-parsed, or (on parse failure) title-only. */
  onDraft: (draft: ParsedTaskDraft) => void;
}

/**
 * Composes the voice-capture seam (`features/voice` — speech-to-text only, kept
 * domain-agnostic per its own README) with the task-domain step of turning a transcript
 * into a full task draft. This hook is deliberately the one place that knows a transcript
 * becomes Task fields — `features/voice` itself never does.
 */
export function useVoiceTaskFill({ onDraft }: UseVoiceTaskFillOptions) {
  const [filling, setFilling] = useState(false);
  const [fillError, setFillError] = useState<VoiceError | null>(null);

  const parseMutation = useMutation({
    mutationFn: (text: string) => voiceApi.parseTask(text),
  });

  const {
    status: captureStatus,
    interimText,
    error: captureError,
    toggle: captureToggle,
    reset: resetCapture,
  } = useVoiceCapture({
    onTranscript: (text) => {
      setFilling(true);

      parseMutation.mutate(text, {
        onSuccess: (draft) => {
          setFilling(false);
          onDraft(draft);
        },
        onError: () => {
          setFilling(false);
          setFillError({
            code: 'unknown',
            message: "Filled the title only — couldn't reach AI fill-in.",
          });
          // Graceful degradation (ai/ARCHITECTURE.md "a voice error is never a blocking
          // alert") — the raw transcript still lands in the title field.
          onDraft({
            title: text,
            description: null,
            categoryId: null,
            dueDate: null,
            dueTime: null,
            recurrence: 'none',
            priority: 'medium',
          });
        },
      });
    },
  });

  const status: VoiceTaskFillStatus = filling ? 'filling' : fillError ? 'error' : captureStatus;
  const error = fillError ?? captureError;

  function toggle() {
    if (captureStatus === 'idle' || captureStatus === 'error') {
      setFillError(null);
    }
    captureToggle();
  }

  function reset() {
    setFilling(false);
    setFillError(null);
    resetCapture();
  }

  return { status, interimText, error, toggle, reset };
}
