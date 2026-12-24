import { useState } from 'react';
import { getSwipeDirection, type TouchPoint } from '@/lib/gestures/swipe';

interface UseSwipeProps {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  minSwipeDistance?: number;
}

function readTouchPoint(e: React.TouchEvent): TouchPoint {
  const touch = e.targetTouches[0];
  return { x: touch.clientX, y: touch.clientY };
}

export function useSwipe({ onSwipeLeft, onSwipeRight, minSwipeDistance = 50 }: UseSwipeProps) {
  const [touchStart, setTouchStart] = useState<TouchPoint | null>(null);
  const [touchEnd, setTouchEnd] = useState<TouchPoint | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(readTouchPoint(e));
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(readTouchPoint(e));
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const direction = getSwipeDirection(touchStart, touchEnd, minSwipeDistance);
    if (direction === 'left') onSwipeLeft?.();
    if (direction === 'right') onSwipeRight?.();
  };

  return { onTouchStart, onTouchMove, onTouchEnd };
}
