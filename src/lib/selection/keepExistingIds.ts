/** Returns the selected ids that still belong to an item, in the order they were selected. */
export function keepExistingIds(
  selectedIds: ReadonlySet<string>,
  items: readonly { id: string }[],
): Set<string> {
  const existingIds = new Set(items.map((item) => item.id));
  return new Set([...selectedIds].filter((id) => existingIds.has(id)));
}
