import { describe, it, expect } from 'vitest';
import { toggleInSet } from '../toggleInSet';

describe('toggleInSet', () => {
  it('should add a value that is missing and keep the others', () => {
    expect([...toggleInSet(new Set([0, 2]), 1)]).toEqual([0, 2, 1]);
  });

  it('should remove a value that is there and keep the others', () => {
    expect([...toggleInSet(new Set(['milk', 'pork']), 'milk')]).toEqual(['pork']);
  });

  it('should treat 0 as a normal value, because the first list row has index 0', () => {
    const ticked = toggleInSet(new Set<number>(), 0);
    expect([...ticked]).toEqual([0]);
    expect(toggleInSet(ticked, 0).size).toBe(0);
  });

  it('should return a new set and leave the original alone, so React sees a change', () => {
    const original = new Set([1]);
    expect(toggleInSet(original, 1)).not.toBe(original);
    expect([...original]).toEqual([1]);
  });
});
