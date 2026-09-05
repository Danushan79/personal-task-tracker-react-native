/**
 * The handoff contract (D-M11, ai/ARCHITECTURE.md "Voice capture seam"). We build the UI;
 * the owner implements the recognizer and swaps it in at `index.ts`. Do not change this
 * file without the owner — anything they have already built against it breaks.
 */
export type VoiceStatus = 'idle' | 'requesting-permission' | 'listening' | 'transcribing' | 'error';

export type VoiceErrorCode =
  | 'permission-denied' // user said no
  | 'unavailable' // no recognizer on this device / build
  | 'no-speech' // heard nothing
  | 'network' // recognizer needed a network and had none
  | 'unknown';

export interface VoiceError {
  code: VoiceErrorCode;
  message: string;
}

export interface VoiceHandlers {
  /** Fired repeatedly as recognition refines. Drives the shimmering interim text. */
  onInterim(text: string): void;
  /** Fired once with the final transcript. Ends the session. */
  onFinal(text: string): void;
  onError(error: VoiceError): void;
}

export interface VoiceSession {
  /** Stop capturing and finalise — onFinal will still fire. */
  stop(): void;
  /** Abandon; no further handler calls. Used by tap-to-cancel (FR-5.5). */
  cancel(): void;
}

export interface VoiceRecognizer {
  /** False when no engine exists in this build. The UI hides the mic entirely. */
  isAvailable(): Promise<boolean>;
  /** Ask for the microphone. Called on first tap only (FR-5.6). */
  requestPermission(): Promise<boolean>;
  start(handlers: VoiceHandlers): Promise<VoiceSession>;
}
