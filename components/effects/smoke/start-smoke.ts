// Puts a canvas in the host element and runs the fluid on it. Returns the function that removes it all.
import { getSupport } from "./gl";
import { createPointer } from "./pointer";
import { smokeSettings, toCanvasPixels } from "./settings";
import { createSimulation } from "./simulation";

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
  let lastTime = Date.now();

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
    frame = requestAnimationFrame(update);
  }

  const onVisibilityChange = () => {
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    lastTime = Date.now();
    frame = requestAnimationFrame(update);
  };

  simulation.resize();
  const stopListening = pointer.listen();
  document.addEventListener("visibilitychange", onVisibilityChange);
  update();

  return () => {
    cancelAnimationFrame(frame);
    stopListening();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    // Frees every texture, buffer and program at once. The canvas is new each time, so this is safe.
    support.gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
}
