import { api } from '@/api/client';
import type { ParsedTaskDraft, TranscribeResponse } from '@/types/api';

function guessMimeType(uri: string): { extension: string; mimeType: string } {
  const match = /\.([a-zA-Z0-9]+)$/.exec(uri);
  const extension = match?.[1]?.toLowerCase() ?? 'm4a';
  const mimeType = extension === 'webm' ? 'audio/webm' : extension === 'wav' ? 'audio/wav' : 'audio/m4a';
  return { extension, mimeType };
}

export const voiceApi = {
  /** Uploads a recorded clip for transcription (Whisper, server-side). */
  transcribe: (uri: string) => {
    const { extension, mimeType } = guessMimeType(uri);
    const formData = new FormData();
    // React Native's FormData accepts this `{ uri, name, type }` shape for a file part.
    formData.append('audio', { uri, name: `recording.${extension}`, type: mimeType } as unknown as Blob);

    return api.post<TranscribeResponse>('/voice/transcribe', formData);
  },

  /** Sends a transcript to the server to be parsed into a structured task draft. */
  parseTask: (text: string) => api.post<ParsedTaskDraft>('/voice/parse-task', { text }),
};
