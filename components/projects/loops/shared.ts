// What the project loops share, ported from the approved preview. It loads gsap: import it only with import().
import { gsap } from "gsap";

export const O = "var(--color-orange)";
export const Y = "var(--color-gold)";
export const CR = "var(--color-text)";
export const SKY = "var(--color-sky)";
export const BL = "var(--color-cobalt)";
export const INK = "var(--color-on-orange)";

export interface Scene {
  /** The moment, in seconds, that explains the loop. Shown with reduced motion. */
  still: number;
  alt: string;
  svg: () => string;
  go: (tl: gsap.core.Timeline, svg: SVGSVGElement) => void;
}

export const T = (x: number, y: number, s: number, t: string, o = "") =>
  `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" fill="${CR}" ${o}>${t}</text>`;

export const H = (x: number, y: number, s: number, t: string, o = "") =>
  `<text x="${x}" y="${y}" font-family="var(--font-patrick)" font-weight="400" font-size="${s}" fill="${Y}" ${o}>${t}</text>`;

/** Monospace text, spaces kept. */
export const M = (x: number, y: number, s: number, t: string, o = "") =>
  `<text x="${x}" y="${y}" font-size="${s}" font-family="ui-monospace,Consolas,Menlo,monospace" fill="${CR}" xml:space="preserve" ${o}>${t}</text>`;

export const R = (x: number, y: number, w: number, h: number, r: number, f: string, o = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;

/** A speech bubble. */
export const bub = (c: string, x: number, y: number, w: number, t: string, tx = 40) =>
  `<g class="${c}"><path d="M${x} ${y}h${w}v62h-${w - tx - 26}l-26 24v-24h-${tx}Z" fill="${CR}" stroke="${CR}" stroke-width="14" stroke-linejoin="round"/><text x="${x + w / 2}" y="${y + 44}" text-anchor="middle" font-family="var(--font-patrick)" font-size="42" fill="${INK}">${t}</text></g>`;

export const face = (c: string, x: number, y: number, f: string, hat: string) =>
  `<g class="${c}" transform="translate(${x} ${y})"><circle r="66" fill="${f}"/>${hat}<g fill="var(--color-page)"><circle cx="-22" cy="-4" r="8"/><circle cx="22" cy="-4" r="8"/><ellipse class="mo" cx="0" cy="28" rx="15" ry="10"/></g></g>`;

/** Short forms of the tweens the loops repeat. */
export const kit = (tl: gsap.core.Timeline, svg: SVGSVGElement) => {
  const $q = <E extends Element = SVGElement>(q: string) => svg.querySelectorAll<E>(q);
  return {
    $q,
    pop: (q: string, t: number, o: gsap.TweenVars = {}) =>
      tl.fromTo($q(q), { scale: 0, autoAlpha: 0, transformOrigin: "50% 80%" }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(1.6)", ...o }, t),
    hide: (q: string, t: number, d = 0.25) => tl.to($q(q), { autoAlpha: 0, duration: d }, t),
    draw: (q: string, t: number, d: number, e = "none") =>
      tl.fromTo($q(q), { strokeDashoffset: 100, autoAlpha: 1 }, { strokeDashoffset: 0, autoAlpha: 1, autoRound: false, duration: d, ease: e }, t),
    /** Types out the text the element already holds. */
    type: (q: string, t: number, d: number) => {
      const el = $q(q)[0];
      const full = el.textContent ?? "";
      const p = { n: 0 };
      tl.fromTo(p, { n: 0 }, { n: full.length, duration: d, ease: "none", onUpdate: () => {
        el.textContent = full.slice(0, Math.round(p.n));
      } }, t);
    },
    set: (q: string, t: number, text: string) =>
      tl.call(() => {
        $q(q)[0].textContent = text;
      }, undefined, t),
  };
};

/** Puts the scene's drawing in `box`, with its timeline paused at the start. */
export function createLoop(scene: Scene, box: Element) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 800 600");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", scene.alt);
  svg.setAttribute("class", "absolute inset-0 size-full");
  svg.innerHTML = `<rect width="800" height="600" fill="var(--color-canvas)"/>${scene.svg()}`;
  box.append(svg);
  const timeline = gsap.timeline({ repeat: -1, paused: true });
  scene.go(timeline, svg);
  return { svg, timeline };
}
