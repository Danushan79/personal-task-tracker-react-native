// import { MockVoiceRecognizer } from '@/features/voice/mock-recognizer';   // dev-only stand-in
import { RealVoiceRecognizer } from '@/features/voice/real-recognizer';
import type { VoiceRecognizer } from '@/features/voice/types';

/**
 * The one line the owner changes to go live. Nothing else in the app imports a
 * recognizer directly — only `use-voice-capture.ts` reads this export.
 */
export const recognizer: VoiceRecognizer = new RealVoiceRecognizer();
// export const recognizer: VoiceRecognizer = new MockVoiceRecognizer();
