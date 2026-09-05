import { MockVoiceRecognizer } from '@/features/voice/mock-recognizer';
import type { VoiceRecognizer } from '@/features/voice/types';
// import { RealVoiceRecognizer } from './real-recognizer';   // <- owner's implementation

/**
 * The one line the owner changes to go live. Nothing else in the app imports a
 * recognizer directly — only `use-voice-capture.ts` reads this export.
 */
export const recognizer: VoiceRecognizer = new MockVoiceRecognizer();
// export const recognizer: VoiceRecognizer = new RealVoiceRecognizer();
