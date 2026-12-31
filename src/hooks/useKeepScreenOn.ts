import { useEffect } from 'react';
import { keepScreenOn } from '@/lib/screen/keepScreenOn';

/** Keeps the phone's screen on while `isActive` is true. */
export function useKeepScreenOn(isActive: boolean) {
  useEffect(() => {
    if (!isActive) return;
    return keepScreenOn(navigator.wakeLock, document);
  }, [isActive]);
}
