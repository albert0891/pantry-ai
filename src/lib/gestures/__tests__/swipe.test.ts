import { describe, expect, it } from 'vitest';
import { getSwipeDirection } from '../swipe';

const MIN_DISTANCE = 50;
const START = { x: 200, y: 400 };

function swipeBy(deltaX: number, deltaY: number) {
  return getSwipeDirection(START, { x: START.x + deltaX, y: START.y + deltaY }, MIN_DISTANCE);
}

describe('getSwipeDirection', () => {
  it.each([
    ['a swipe left', -120, 0, 'left'],
    ['a swipe right', 120, 0, 'right'],
    ['a swipe left that drifts down a little', -120, 40, 'left'],
    ['a swipe right that drifts up a little', 120, -40, 'right'],
  ])('recognizes %s', (_name, deltaX, deltaY, expected) => {
    expect(swipeBy(deltaX, deltaY)).toBe(expected);
  });

  it.each([
    ['a tap', 0, 0],
    ['a movement of exactly the minimum distance', -50, 0],
    ['scrolling down with sideways drift past the minimum', -60, -300],
    ['scrolling up with sideways drift past the minimum', 60, 300],
    ['an exact diagonal', 100, 100],
  ])('ignores %s', (_name, deltaX, deltaY) => {
    expect(swipeBy(deltaX, deltaY)).toBeNull();
  });

  it('recognizes a swipe that starts at the very edge of the screen', () => {
    expect(getSwipeDirection({ x: 0, y: 0 }, { x: 120, y: 0 }, MIN_DISTANCE)).toBe('right');
  });
});
