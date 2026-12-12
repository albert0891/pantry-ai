import { z } from 'zod';
import { ITEM_NAME_MAX_LENGTH } from '../constants/limits';
import { isCalendarDate } from '../dates/calendarDate';

export const VALID_CATEGORIES = [
  'PRODUCE',
  'DAIRY',
  'MEAT',
  'PANTRY',
  'FROZEN',
  'BEVERAGE',
  'OTHER',
];

export const ITEM_NAME_TOO_LONG = `Item name must be ${ITEM_NAME_MAX_LENGTH} characters or fewer.`;

/** Item name as stored on a PantryItem (add / edit). */
export const ItemNameSchema = z
  .string()
  .trim()
  .min(1, 'Item name is required.')
  .max(ITEM_NAME_MAX_LENGTH, ITEM_NAME_TOO_LONG);

/**
 * Item quantity as stored on a PantryItem (add / edit). GraphQL's Int only checks for a
 * whole number, so zero and negative values would otherwise reach the database.
 */
export const ItemQuantitySchema = z.number().int().min(1, 'Quantity must be at least 1.');

/** How many units moveItem moves. A negative amount would add to the source item instead. */
export const MoveAmountSchema = z.number().int().min(1, 'Amount to move must be at least 1.');

export const ParsedItemSchema = z.object({
  name: z.coerce.string().trim().min(1, 'Name is required'),
  quantity: z.coerce.number().positive().optional(),
  category: z.coerce.string().optional(),
  expiryDate: z.coerce.string().optional(),
});

export type ParsedItem = z.infer<typeof ParsedItemSchema>;

/**
 * Shapes AI-parsed fields into what the GraphQL API accepts: a whole-number
 * quantity (PantryItem.quantity is an Int), a known category, a YYYY-MM-DD
 * date, and a name within the item name limit. Invalid optional fields are
 * corrected or dropped instead of failing the whole parse, so the user keeps
 * whatever the AI did understand.
 */
export function normalizeParsedItem(item: ParsedItem): ParsedItem {
  // Cut rather than reject: the user can still edit the name before saving.
  const normalized: ParsedItem = { name: item.name.trim().slice(0, ITEM_NAME_MAX_LENGTH) };

  if (item.quantity !== undefined) {
    normalized.quantity = Math.max(1, Math.round(item.quantity));
  }
  if (item.category) {
    const category = item.category.trim().toUpperCase();
    normalized.category = VALID_CATEGORIES.includes(category) ? category : 'OTHER';
  }
  if (isCalendarDate(item.expiryDate)) {
    normalized.expiryDate = item.expiryDate;
  }

  return normalized;
}
