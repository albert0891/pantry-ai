import { describe, expect, it } from 'vitest';
import { getSpeechErrorMessage } from '../speechErrors';

describe('getSpeechErrorMessage', () => {
  it('explains a blocked microphone', () => {
    expect(getSpeechErrorMessage('not-allowed')).toMatch(/microphone access is blocked/i);
    expect(getSpeechErrorMessage('service-not-allowed')).toMatch(/microphone access is blocked/i);
  });

  it('asks the user to try again when nothing was heard', () => {
    expect(getSpeechErrorMessage('no-speech')).toMatch(/didn't hear anything/i);
  });

  it('stays silent when listening was stopped on purpose', () => {
    expect(getSpeechErrorMessage('aborted')).toBeNull();
  });

  it('falls back to a generic message for unknown or missing codes', () => {
    const fallback = getSpeechErrorMessage('something-new');
    expect(fallback).toMatch(/voice input failed/i);
    expect(getSpeechErrorMessage(undefined)).toBe(fallback);
    expect(getSpeechErrorMessage(42)).toBe(fallback);
  });

  it('does not treat inherited object keys as error codes', () => {
    expect(getSpeechErrorMessage('toString')).toBe(getSpeechErrorMessage('something-new'));
  });
});
