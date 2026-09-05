# Voice capture — handoff

This app's voice UI (mic button, pulse, transcription panel, error states) is complete
and talks only to the `VoiceRecognizer` interface below. It is currently backed by
`MockVoiceRecognizer`, which replays a scripted transcript with fake timing — no
microphone, no native module, no network. To go live, implement this interface for real
and change **one line**.

## The interface (`types.ts`)

```ts
export type VoiceStatus = 'idle' | 'requesting-permission' | 'listening' | 'transcribing' | 'error';

export type VoiceErrorCode =
  | 'permission-denied' // user said no
  | 'unavailable'       // no recognizer on this device / build
  | 'no-speech'         // heard nothing
  | 'network'           // recognizer needed a network and had none
  | 'unknown';

export interface VoiceError { code: VoiceErrorCode; message: string }

export interface VoiceHandlers {
  onInterim(text: string): void;   // fired repeatedly as recognition refines
  onFinal(text: string): void;     // fired once with the final transcript; ends the session
  onError(error: VoiceError): void;
}

export interface VoiceSession {
  stop(): void;    // stop capturing and finalise — onFinal still fires
  cancel(): void;  // abandon; no further handler calls, ever (see the contract below)
}

export interface VoiceRecognizer {
  isAvailable(): Promise<boolean>;               // false hides the mic entirely
  requestPermission(): Promise<boolean>;         // called on first tap only
  start(handlers: VoiceHandlers): Promise<VoiceSession>;
}
```

## The one line to change (`index.ts`)

```ts
import { MockVoiceRecognizer } from './mock-recognizer';
import { RealVoiceRecognizer } from './real-recognizer'; // <- add your implementation file

export const recognizer: VoiceRecognizer = new RealVoiceRecognizer(); // <- swap this line
```

Nothing else in the app imports a recognizer directly — only `use-voice-capture.ts` reads
this export, and only the mic section (`src/components/task/voice-section.tsx`) uses that
hook.

## Which UI state each callback drives

| Callback | UI effect |
| -------- | --------- |
| `isAvailable()` resolving `false` | The whole mic section is hidden — nothing else renders |
| `requestPermission()` resolving `false` | Status -> `error`, inline caption "Microphone permission was denied." under the mic — never a blocking alert |
| First `onInterim(text)` call | Status flips `listening` -> `transcribing`; the transcription panel slides in (300ms) below the mic |
| Every subsequent `onInterim(text)` | Updates the interim text shown in the panel |
| `onFinal(text)` | The transcript is written into the task's Title field; status returns to `idle`; the panel slides out |
| `onError(error)` | Status -> `error`; `error.message` renders as an inline caption under the mic; the typed form stays fully usable |

Tapping the mic while `status === 'listening'` calls `session.cancel()` — this must **not**
call `onTranscript` (the title field is untouched). Tapping while `status === 'transcribing'`
or `'requesting-permission'` is ignored by the hook; a real recognizer never needs to worry
about being cancelled during those windows from this app's side.

## The one contract that matters most

**`cancel()` must fire zero further handler calls — not `onInterim`, not `onFinal`, not
`onError`.** The mock's own test (`mock-recognizer.test.ts`) asserts this: a cancelled
session that then goes on to call `onFinal` would silently overwrite whatever the user
typed into the Title field after cancelling. If your implementation streams audio to a
background thread or a network call, make sure cancellation actually tears that down
rather than just ignoring the eventual result client-side.

## What NOT to change

- `types.ts` — treat it as frozen. If you need a new error code or a new field, that's a
  contract change; make it deliberately and update this README and the UI's handling of it
  together, in the same change.
- `mock-recognizer.ts` — keep it around after you go live. It's what keeps the UI
  developable and testable without a device, a microphone, or a network connection.
