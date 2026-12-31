/** The parts of the browser this module needs, so tests can pass in fakes. */
interface ScreenLock {
  readonly released: boolean;
  release(): Promise<void>;
}

interface ScreenLockApi {
  request(type: 'screen'): Promise<ScreenLock>;
}

type PageVisibility = Pick<
  Document,
  'visibilityState' | 'addEventListener' | 'removeEventListener'
>;

/**
 * Stops the screen from dimming or locking until the returned function is called.
 *
 * The browser drops the lock whenever the page is hidden (another app, another tab), so it is
 * requested again each time the page comes back. Does nothing where the API is missing.
 */
export function keepScreenOn(api: ScreenLockApi | undefined, page: PageVisibility): () => void {
  if (!api) return () => {};

  let currentLock: ScreenLock | null = null;
  let isStopped = false;

  const release = (lock: ScreenLock) => {
    lock.release().catch(() => {});
  };

  const requestLock = async () => {
    if (page.visibilityState !== 'visible') return;
    if (currentLock && !currentLock.released) return;
    try {
      const lock = await api.request('screen');
      // The recipe may have closed, or another request may have won, while this one was pending.
      if (isStopped || (currentLock && !currentLock.released)) release(lock);
      else currentLock = lock;
    } catch {
      // Refused, for example in battery saver. The recipe still works; the screen just dims as usual.
    }
  };

  requestLock();
  page.addEventListener('visibilitychange', requestLock);

  return () => {
    isStopped = true;
    page.removeEventListener('visibilitychange', requestLock);
    if (currentLock) release(currentLock);
  };
}
