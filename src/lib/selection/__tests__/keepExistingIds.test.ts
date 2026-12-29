import { describe, it, expect } from 'vitest';
import { keepExistingIds } from '../keepExistingIds';

const items = [{ id: 'apples' }, { id: 'milk' }, { id: 'pork' }];

describe('keepExistingIds', () => {
  it('should keep every id that still has an item, in selection order', () => {
    expect([...keepExistingIds(new Set(['pork', 'apples']), items)]).toEqual(['pork', 'apples']);
  });

  it('should drop the id of a deleted item and keep the others', () => {
    expect([...keepExistingIds(new Set(['eggs', 'milk']), items)]).toEqual(['milk']);
  });

  it('should return an empty set when nothing is selected or no item is left', () => {
    expect(keepExistingIds(new Set(), items).size).toBe(0);
    expect(keepExistingIds(new Set(['milk']), []).size).toBe(0);
  });

  it('should not change the original selection', () => {
    const selected = new Set(['eggs', 'milk']);
    keepExistingIds(selected, items);
    expect([...selected]).toEqual(['eggs', 'milk']);
  });
});
