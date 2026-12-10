import { describe, expect, it } from 'vitest';
import { getSpeechRecognition, readTranscript, type SpeechResultEvent } from '../recognition';

/** Builds the nested list shape the browser hands to `onresult`. */
const eventWith = (...alternatives: string[][]): SpeechResultEvent =>
  ({
    results: alternatives.map((alts) => alts.map((transcript) => ({ transcript }))),
  }) as unknown as SpeechResultEvent;

describe('readTranscript', () => {
  it('returns the first alternative of the first result, trimmed', () => {
    expect(readTranscript(eventWith(['  two cartons of milk ', 'too cartons']))).toBe(
      'two cartons of milk',
    );
  });

  it('returns null when there is no result or no alternative', () => {
    expect(readTranscript(eventWith())).toBeNull();
    expect(readTranscript(eventWith([]))).toBeNull();
  });

  it('returns null for a blank transcript', () => {
    expect(readTranscript(eventWith(['   ']))).toBeNull();
  });
});

describe('getSpeechRecognition', () => {
  class Standard {}
  class Prefixed {}

  it('prefers the standard constructor', () => {
    const scope = { SpeechRecognition: Standard, webkitSpeechRecognition: Prefixed };
    expect(getSpeechRecognition(scope as never)).toBe(Standard);
  });

  it('falls back to the webkit-prefixed constructor', () => {
    expect(getSpeechRecognition({ webkitSpeechRecognition: Prefixed } as never)).toBe(Prefixed);
  });

  it('returns undefined when the browser has neither', () => {
    expect(getSpeechRecognition({} as never)).toBeUndefined();
  });
});
