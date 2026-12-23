/**
 * Time for a scripted demo: it only runs while the element is on screen, the tab is in front and nobody paused it.
 * After `stop()` pending waits never resolve, so a script that awaits them simply ends there.
 */
export function demoClock(element: Element, isPaused: () => boolean) {
  let visible = true;
  let time = 0;
  let last = performance.now();
  let frame = 0;
  const waiters = new Set<{ at: number; resolve: () => void }>();

  const tick = (now: number) => {
    const delta = Math.min(now - last, 100);
    last = now;
    if (visible && !isPaused()) time += delta;
    for (const waiter of waiters) {
      if (waiter.at > time) continue;
      waiters.delete(waiter);
      waiter.resolve();
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(element);

  return {
    wait: (ms: number) => new Promise<void>((resolve) => waiters.add({ at: time + ms, resolve })),
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      waiters.clear();
    },
  };
}

/** Fixed per-character delays, so typing feels human but plays the same every time. */
export const keyDelay = (index: number) => 34 + ((index * 37) % 7) * 9;
