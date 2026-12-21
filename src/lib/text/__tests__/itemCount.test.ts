import { describe, expect, it } from 'vitest';
import { formatItemCount } from '../itemCount';

describe('formatItemCount', () => {
  it.each([
    [0, '0 items'],
    [1, '1 item'],
    [2, '2 items'],
    [21, '21 items'],
  ])('formats %i as "%s"', (count, expected) => {
    expect(formatItemCount(count)).toBe(expected);
  });
});
