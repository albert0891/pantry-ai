/** Shown when listening ended without any words. */
export const NO_SPEECH_MESSAGE = "Didn't hear anything. Please try again.";

/**
 * User-facing messages for the Web Speech API `error` codes.
 * See https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognitionErrorEvent/error
 * A null message means the error needs no message (the listening was stopped on purpose).
 */
const SPEECH_ERROR_MESSAGES: Record<string, string | null> = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser settings.',
  'service-not-allowed': 'Microphone access is blocked. Allow it in your browser settings.',
  'no-speech': NO_SPEECH_MESSAGE,
  'audio-capture': 'No microphone was found.',
  network: 'Voice input needs an internet connection.',
  aborted: null,
};

const FALLBACK_MESSAGE = 'Voice input failed. Please try again.';

/** Shown when the browser has no Web Speech API (e.g. Firefox). */
export const SPEECH_UNSUPPORTED_MESSAGE =
  'Voice input is not supported in this browser. Please type the item instead.';

/** Maps a speech recognition error code to the message shown in the item form. */
export function getSpeechErrorMessage(code: unknown): string | null {
  if (typeof code === 'string' && Object.hasOwn(SPEECH_ERROR_MESSAGES, code)) {
    return SPEECH_ERROR_MESSAGES[code];
  }
  return FALLBACK_MESSAGE;
}
