export interface TouchPoint {
  x: number;
  y: number;
}

export type SwipeDirection = 'left' | 'right';

/**
 * Which way a finger swiped, or null if it was not a sideways swipe. The finger has to travel
 * further sideways than up or down: a thumb scrolling a list drifts sideways too, and that
 * drift alone can pass the minimum distance.
 */
export function getSwipeDirection(
  start: TouchPoint,
  end: TouchPoint,
  minDistance: number,
): SwipeDirection | null {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;

  if (Math.abs(deltaX) <= minDistance) return null;
  if (Math.abs(deltaX) <= Math.abs(deltaY)) return null;
  return deltaX < 0 ? 'left' : 'right';
}
