/**
 * Minimal types for the Web Speech API's SpeechRecognition, which TypeScript's DOM library
 * does not declare (only its result lists are). Covers just what the item form uses.
 * See https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
 */

export interface SpeechResultEvent {
  readonly results: SpeechRecognitionResultList;
}

export interface SpeechErrorEvent {
  /** An error code such as 'not-allowed' or 'no-speech'. */
  readonly error: string;
}

export interface SpeechRecognizer {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  start(): void;
  stop(): void;
}

export type SpeechRecognizerConstructor = new () => SpeechRecognizer;

/** The two global names browsers use: the standard one and Chrome/Safari's prefixed one. */
type SpeechScope = {
  SpeechRecognition?: SpeechRecognizerConstructor;
  webkitSpeechRecognition?: SpeechRecognizerConstructor;
};

/** Returns the browser's SpeechRecognition constructor, or undefined if it has none (e.g. Firefox). */
export function getSpeechRecognition(
  scope: SpeechScope = window as unknown as SpeechScope,
): SpeechRecognizerConstructor | undefined {
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

/** The best transcript of the first result, or null if the browser returned nothing usable. */
export function readTranscript(event: SpeechResultEvent): string | null {
  const transcript = event.results[0]?.[0]?.transcript?.trim();
  return transcript ? transcript : null;
}
