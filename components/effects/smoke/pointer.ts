// Turns mouse or finger movement into splats: where, how fast and what colour.
import { toCanvasPixels, type SmokeSettings } from "./settings";
import type { Color, Splat } from "./simulation";

export function smokeColor(speed: number, intensity: number): Color {
  const normalizedSpeed = Math.min((speed || 0.01) * 40.0, 1.0);
  // Deep blue base with a golden yellow accent that grows with speed.
  const [r1, g1, b1] = [18 / 255, 29 / 255, 53 / 255];
  const [r2, g2, b2] = [255 / 255, 215 / 255, 0 / 255];
  const mix = normalizedSpeed * 0.55 + Math.random() * 0.1;

  let r = r1 * (1 - mix) + r2 * mix;
  let g = g1 * (1 - mix) + g2 * mix;
  let b = b1 * (1 - mix) + b2 * mix;

  // A rare muted platinum highlight, only at full speed.
  if (normalizedSpeed > 0.95 && Math.random() < 0.02) {
    r = g = b = 130 / 255;
  }
  return { r: r * intensity, g: g * intensity, b: b * intensity };
}

export interface Pointer {
  /** Starts listening, and calls `onMove` for each movement. Returns the cleanup. */
  listen(onMove: () => void): () => void;
  /** The movement since the last call, or null if there was none. */
  take(): Splat | null;
}

export function createPointer(canvas: HTMLCanvasElement, config: SmokeSettings, isTouch: boolean): Pointer {
  let x = 0;
  let y = 0;
  let pending: Splat | null = null;
  let seen = false;

  function move(clientX: number, clientY: number, speedLimit: number): void {
    const nextX = toCanvasPixels(clientX, config) / canvas.width;
    const nextY = 1.0 - toCanvasPixels(clientY, config) / canvas.height;
    const aspectRatio = canvas.width / canvas.height;
    const dx = (nextX - x) * Math.min(aspectRatio, 1);
    const dy = (nextY - y) / Math.max(aspectRatio, 1);
    const speed = seen ? Math.min(Math.sqrt(dx * dx + dy * dy), speedLimit) : 0.01;
    seen = true;
    x = nextX;
    y = nextY;
    const color = smokeColor(speed, config.colorIntensity);
    pending = Math.abs(dx) > 0 || Math.abs(dy) > 0 ? { x, y, dx, dy, color } : null;
  }

  return {
    listen(onMove) {
      const onMouse = (event: MouseEvent) => {
        move(event.clientX, event.clientY, Infinity);
        onMove();
      };
      const onTouch = (event: TouchEvent) => {
        const touch = event.touches[0];
        if (!touch) return;
        move(touch.clientX, touch.clientY, 0.08);
        onMove();
      };
      window.addEventListener("touchmove", onTouch, { passive: true });
      // Not on phones: they send made-up mouse events after a tap.
      if (!isTouch) window.addEventListener("mousemove", onMouse);
      return () => {
        window.removeEventListener("touchmove", onTouch);
        window.removeEventListener("mousemove", onMouse);
      };
    },
    take() {
      const splat = pending;
      pending = null;
      return splat;
    },
  };
}
