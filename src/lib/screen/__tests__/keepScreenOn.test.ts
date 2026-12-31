import { describe, it, expect, vi } from 'vitest';
import { keepScreenOn } from '../keepScreenOn';

class FakeLock {
  released = false;
  release = vi.fn(async () => {
    this.released = true;
  });
}

class FakePage extends EventTarget {
  visibilityState: DocumentVisibilityState = 'visible';
  setVisibility(state: DocumentVisibilityState) {
    this.visibilityState = state;
    this.dispatchEvent(new Event('visibilitychange'));
  }
}

function setup() {
  const locks: FakeLock[] = [];
  const request = vi.fn(async () => {
    const lock = new FakeLock();
    locks.push(lock);
    return lock;
  });
  return { locks, request, page: new FakePage() };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const heldLocks = (locks: FakeLock[]) => locks.filter((lock) => !lock.released).length;

describe('keepScreenOn', () => {
  it('should hold one lock until it is stopped', async () => {
    const { locks, request, page } = setup();
    const stop = keepScreenOn({ request }, page);
    await settle();
    expect(heldLocks(locks)).toBe(1);

    stop();
    await settle();
    expect(heldLocks(locks)).toBe(0);
  });

  it('should ask again when the page comes back after the browser dropped the lock', async () => {
    const { locks, request, page } = setup();
    keepScreenOn({ request }, page);
    await settle();

    locks[0].released = true;
    page.setVisibility('hidden');
    await settle();
    expect(request).toHaveBeenCalledTimes(1);

    page.setVisibility('visible');
    await settle();
    expect(request).toHaveBeenCalledTimes(2);
    expect(heldLocks(locks)).toBe(1);
  });

  it('should release a lock that arrives after it was stopped', async () => {
    const { locks, request, page } = setup();
    keepScreenOn({ request }, page)();
    await settle();
    expect(locks).toHaveLength(1);
    expect(heldLocks(locks)).toBe(0);
  });

  it('should keep only one lock when two requests overlap', async () => {
    const { locks, request, page } = setup();
    keepScreenOn({ request }, page);
    page.setVisibility('visible');
    await settle();
    expect(locks).toHaveLength(2);
    expect(heldLocks(locks)).toBe(1);
  });

  it('should not ask again after it was stopped', async () => {
    const { request, page } = setup();
    keepScreenOn({ request }, page)();
    page.setVisibility('visible');
    await settle();
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('should stay quiet when the browser refuses or has no such API', async () => {
    const page = new FakePage();
    const request = vi.fn().mockRejectedValue(new Error('NotAllowedError'));
    const stop = keepScreenOn({ request }, page);
    await settle();
    expect(() => stop()).not.toThrow();
    expect(() => keepScreenOn(undefined, page)()).not.toThrow();
  });
});
