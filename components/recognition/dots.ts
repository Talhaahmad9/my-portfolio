// The canvas of dots: the count up and the springs. Loaded late by score-dots.tsx. Browser only.
import { whileVisible } from "@/components/hero/while-visible";
import type { dotGrid } from "@/lib/public/recognition";
import { prefersReducedMotion } from "@/lib/reduced-motion";

const COUNT_MS = 1250;
// The preview's springs are per frame at 60Hz, so they step by the clock at that rate.
const STEP_MS = 1000 / 60;
// A long gap, such as a return to the tab, is not caught up on.
const MAX_STEPS = 5;
const AWAY = -10_000;

interface Dot {
  x: number;
  y: number;
  /** Where it is now, and how fast it moves. */
  a: number;
  b: number;
  u: number;
  v: number;
}

export function startDots(
  canvas: HTMLCanvasElement,
  score: HTMLElement,
  value: number,
  grid: ReturnType<typeof dotGrid>,
): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  const { total, lit, cols, rows, centred } = grid;
  const calm = prefersReducedMotion();
  const style = getComputedStyle(canvas);
  const orange = style.getPropertyValue("--color-orange");
  const track = style.getPropertyValue("--color-track");

  let dots: Dot[] = [];
  let width = 0;
  let height = 0;
  let size = 0;
  let mouseX = AWAY;
  let mouseY = AWAY;
  let countStart: number | null = null;
  let shown = calm ? 1 : 0;
  let visible = false;
  let stale = true;
  let frame = 0;
  let last = 0;
  let owed = 0;

  const draw = () => {
    stale = false;
    context.clearRect(0, 0, width, height);
    for (const on of [false, true]) {
      context.fillStyle = on ? orange : track;
      context.beginPath();
      dots.forEach((dot, i) => {
        if (i < lit * shown !== on) return;
        context.moveTo(dot.a + size, dot.b);
        context.arc(dot.a, dot.b, size, 0, Math.PI * 2);
      });
      context.fill();
    }
  };

  const fit = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const cell = Math.min(width / cols, height / rows);
    const left = centred ? (width - cell * cols) / 2 : 0;
    size = cell * 0.32;
    dots = Array.from({ length: total }, (_, i) => {
      const x = left + ((i % cols) + 0.5) * cell;
      const y = (Math.floor(i / cols) + 0.5) * cell;
      return { x, y, a: x, b: y, u: 0, v: 0 };
    });
    if (visible) draw();
    else stale = true;
  };

  /** One 60th of a second of spring. */
  const step = () => {
    const box = canvas.getBoundingClientRect();
    const px = mouseX - box.left;
    const py = mouseY - box.top;
    const reach = Math.max(54, width * 0.13);
    let changed = false;
    let moving = false;
    for (const dot of dots) {
      const dx = dot.a - px;
      const dy = dot.b - py;
      const far = Math.hypot(dx, dy);
      const push = far < reach && far > 0 ? ((1 - far / reach) * 2.6) / far : 0;
      const forceX = dx * push + (dot.x - dot.a) * 0.05;
      const forceY = dy * push + (dot.y - dot.b) * 0.05;
      dot.u = (dot.u + forceX) * 0.84;
      dot.v = (dot.v + forceY) * 0.84;
      const speed = Math.abs(dot.u) + Math.abs(dot.v);
      const home = Math.abs(dot.a - dot.x) + Math.abs(dot.b - dot.y);
      if (!push && speed <= 0.02 && home <= 0.4) {
        if (speed || home) changed = true;
        Object.assign(dot, { a: dot.x, b: dot.y, u: 0, v: 0 });
        continue;
      }
      dot.a += dot.u;
      dot.b += dot.v;
      changed = true;
      // The force too: a dot at the top of its swing is still for one step.
      if (speed > 0.02 || Math.abs(forceX) + Math.abs(forceY) > 0.02) moving = true;
    }
    return { changed, moving };
  };

  const tick = (now: number) => {
    frame = 0;
    owed += Math.max(0, now - last);
    last = now;
    let steps = Math.floor(owed / STEP_MS);
    owed -= steps * STEP_MS;
    if (steps > MAX_STEPS) {
      steps = MAX_STEPS;
      owed = 0;
    }
    // A fast screen has frames between two steps.
    if (!steps) {
      frame = requestAnimationFrame(tick);
      return;
    }

    let changed = false;
    let moving = false;
    for (let i = 0; i < steps && !calm; i++) {
      const result = step();
      changed ||= result.changed;
      moving = result.moving;
    }

    const counting = countStart !== null && shown < 1;
    if (counting) {
      const k = Math.min(1, Math.max(0, now - countStart!) / COUNT_MS);
      shown = 1 - (1 - k) ** 3;
      score.textContent = String(Math.round(value * shown));
    }
    if (changed || counting) draw();
    if (moving || (counting && shown < 1)) frame = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (frame || !visible) return;
    last = performance.now();
    owed = STEP_MS;
    frame = requestAnimationFrame(tick);
  };

  // Touch does not move the dots, so scrolling stays calm.
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    mouseX = event.clientX;
    mouseY = event.clientY;
    wake();
  };
  const leave = () => {
    mouseX = AWAY;
    mouseY = AWAY;
    wake();
  };

  const resize = new ResizeObserver(fit);
  resize.observe(canvas);

  const stopWatching = whileVisible(canvas, () => {
    visible = true;
    if (stale) draw();
    if (!calm) {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("scroll", wake, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      wake();
    }
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", wake);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  });

  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      countStart = performance.now();
      wake();
    },
    { threshold: 0.3 },
  );
  if (!calm) seen.observe(canvas);

  return () => {
    seen.disconnect();
    resize.disconnect();
    stopWatching();
    score.textContent = String(value);
  };
}
