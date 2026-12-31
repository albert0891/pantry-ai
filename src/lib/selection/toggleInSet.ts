/** Returns a copy of the set with the value added if it was missing, or removed if it was there. */
export function toggleInSet<T>(values: ReadonlySet<T>, value: T): Set<T> {
  const next = new Set(values);
  if (!next.delete(value)) next.add(value);
  return next;
}
