// Puts a canvas in the host element and runs the fluid on it. Returns the function that removes it all.
import { getSupport } from "./gl";
import { createPointer } from "./pointer";
import { smokeSettings, toCanvasPixels } from "./settings";
import { createSimulation } from "./simulation";

/** Seconds of simulated time after the last movement. By then the smoke has faded to nothing. */
const SLEEP_AFTER = 8;

export function startSmoke(host: HTMLElement): () => void {
  // The main pointer decides: a laptop with a touchscreen is still a laptop.
  const isTouch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const config = smokeSettings(isTouch);

  const canvas = document.createElement("canvas");
  canvas.id = "fluid";
  canvas.style.cssText = "width: 100%; height: 100%; display: block;";
  host.appendChild(canvas);

  const support = getSupport(canvas);
  if (!support) {
    canvas.remove();
    return () => {};
  }

  const simulation = createSimulation(support, config);
  const pointer = createPointer(canvas, config, isTouch);

  let frame = 0;
  let lastTime = 0;
  /** Simulated seconds since the last movement. At SLEEP_AFTER nothing is drawn until the next one. */
  let still = SLEEP_AFTER;

  /** Matches the canvas to its size on screen. True when that changed. */
  function fitCanvas(): boolean {
    const width = toCanvasPixels(canvas.clientWidth, config);
    const height = toCanvasPixels(canvas.clientHeight, config);
    if (canvas.width === width && canvas.height === height) return false;
    canvas.width = width;
    canvas.height = height;
    return true;
  }

  function update(): void {
    const now = Date.now();
    const dt = Math.min((now - lastTime) / 1000, 0.016666);
    lastTime = now;
    if (fitCanvas()) simulation.resize();
    const splat = pointer.take();
    if (splat) simulation.splat(splat);
    simulation.step(dt);
    simulation.render();
    still = splat ? 0 : still + dt;
    frame = still < SLEEP_AFTER ? requestAnimationFrame(update) : 0;
  }

  function wake(): void {
    still = 0;
    if (frame || document.hidden) return;
    lastTime = Date.now();
    frame = requestAnimationFrame(update);
  }

  const onVisibilityChange = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (still < SLEEP_AFTER) wake();
  };

  fitCanvas();
  simulation.resize();
  const stopListening = pointer.listen(wake);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return () => {
    cancelAnimationFrame(frame);
    stopListening();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    // Frees every texture, buffer and program at once. The canvas is new each time, so this is safe.
    support.gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
}
