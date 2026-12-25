/** Runs `start` only while the element is on screen and the tab is visible. Returns the cleanup. */
export function whileVisible(element: Element, start: () => () => void): () => void {
  let stop: (() => void) | null = null;
  let onScreen = false;

  const halt = () => {
    stop?.();
    stop = null;
  };
  const update = () => {
    if (!onScreen || document.hidden) halt();
    else stop ??= start();
  };

  const observer = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  });
  observer.observe(element);
  document.addEventListener("visibilitychange", update);

  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", update);
    halt();
  };
}
