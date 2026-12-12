import { describe, it, expect } from 'vitest';
import {
  ItemNameSchema,
  ItemQuantitySchema,
  MoveAmountSchema,
  ParsedItemSchema,
  VALID_CATEGORIES,
  normalizeParsedItem,
} from '../pantry';
import { ITEM_NAME_MAX_LENGTH } from '../../constants/limits';

describe('ParsedItemSchema', () => {
  it('should parse a valid complete object (Happy Path)', () => {
    const validData = {
      name: 'Apples',
      quantity: 5,
      category: 'PRODUCE',
      expiryDate: '2026-12-31',
    };
    const result = ParsedItemSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should coerce string numbers into numbers', () => {
    const dataWithStringQuantity = {
      name: 'Milk',
      quantity: '2', // AI sometimes returns stringified numbers
      category: 'DAIRY',
    };
    const result = ParsedItemSchema.safeParse(dataWithStringQuantity);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.quantity).toBe(2);
      expect(typeof result.data.quantity).toBe('number');
    }
  });

  it('should fail if name is completely missing or empty', () => {
    const missingName = {
      quantity: 1,
      category: 'OTHER',
    };
    const result = ParsedItemSchema.safeParse(missingName);
    expect(result.success).toBe(false);

    const result2 = ParsedItemSchema.safeParse({ name: '' });
    expect(result2.success).toBe(false);
  });

  it('should fail if name is only whitespace', () => {
    expect(ParsedItemSchema.safeParse({ name: '   ' }).success).toBe(false);
    expect(ParsedItemSchema.safeParse({ name: '\n\t ' }).success).toBe(false);
  });

  it('should trim the name', () => {
    const result = ParsedItemSchema.safeParse({ name: '  Fuji Apples  ' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Fuji Apples');
    }
  });

  it('should accept missing optional fields', () => {
    const justName = {
      name: 'Chicken',
    };
    const result = ParsedItemSchema.safeParse(justName);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Chicken');
      expect(result.data.quantity).toBeUndefined();
      expect(result.data.category).toBeUndefined();
      expect(result.data.expiryDate).toBeUndefined();
    }
  });

  it('should fail if quantity is a negative number', () => {
    const negativeQuantity = {
      name: 'Salt',
      quantity: -1,
    };
    const result = ParsedItemSchema.safeParse(negativeQuantity);
    expect(result.success).toBe(false);
  });
});

describe('normalizeParsedItem', () => {
  it('rounds quantities to whole numbers of at least 1', () => {
    expect(normalizeParsedItem({ name: 'Eggs', quantity: 2.6 }).quantity).toBe(3);
    expect(normalizeParsedItem({ name: 'Rice', quantity: 0.3 }).quantity).toBe(1);
    expect(normalizeParsedItem({ name: 'Salt' }).quantity).toBeUndefined();
  });

  it('upper-cases known categories and maps unknown ones to OTHER', () => {
    expect(normalizeParsedItem({ name: 'Milk', category: 'dairy' }).category).toBe('DAIRY');
    expect(normalizeParsedItem({ name: 'Soap', category: 'HOUSEHOLD' }).category).toBe('OTHER');
    for (const category of VALID_CATEGORIES) {
      expect(normalizeParsedItem({ name: 'x', category }).category).toBe(category);
    }
  });

  it('keeps only YYYY-MM-DD expiry dates', () => {
    expect(normalizeParsedItem({ name: 'Ham', expiryDate: '2026-11-08' }).expiryDate).toBe(
      '2026-11-08',
    );
    expect(normalizeParsedItem({ name: 'Ham', expiryDate: 'next Wednesday' })).not.toHaveProperty(
      'expiryDate',
    );
  });

  it('drops an expiry date that is not on the calendar', () => {
    expect(normalizeParsedItem({ name: 'Ham', expiryDate: '2026-02-30' })).not.toHaveProperty(
      'expiryDate',
    );
  });

  it('trims the item name', () => {
    expect(normalizeParsedItem({ name: '  Minced Pork 250g ' }).name).toBe('Minced Pork 250g');
  });

  it('cuts an over-long AI name to the item name limit instead of failing', () => {
    const name = normalizeParsedItem({ name: 'a'.repeat(ITEM_NAME_MAX_LENGTH + 50) }).name;
    expect(name).toHaveLength(ITEM_NAME_MAX_LENGTH);
  });
});

describe('ItemNameSchema', () => {
  it('accepts a name at the limit and trims it', () => {
    expect(ItemNameSchema.parse('  Milk  ')).toBe('Milk');
    expect(ItemNameSchema.safeParse('a'.repeat(ITEM_NAME_MAX_LENGTH)).success).toBe(true);
  });

  it('rejects blank and over-long names', () => {
    expect(ItemNameSchema.safeParse('   ').success).toBe(false);
    expect(ItemNameSchema.safeParse('a'.repeat(ITEM_NAME_MAX_LENGTH + 1)).success).toBe(false);
  });
});

describe.each([
  ['ItemQuantitySchema', ItemQuantitySchema],
  ['MoveAmountSchema', MoveAmountSchema],
])('%s', (_, schema) => {
  it('accepts whole numbers from 1 up', () => {
    expect(schema.parse(1)).toBe(1);
    expect(schema.parse(12)).toBe(12);
  });

  it('rejects zero and negative numbers', () => {
    expect(schema.safeParse(0).success).toBe(false);
    expect(schema.safeParse(-3).success).toBe(false);
  });

  it('rejects fractions and non-numbers', () => {
    expect(schema.safeParse(1.5).success).toBe(false);
    expect(schema.safeParse('2').success).toBe(false);
    expect(schema.safeParse(Number.NaN).success).toBe(false);
  });
});
