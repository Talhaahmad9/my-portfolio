// The drawing's story, ported from the approved preview. Loaded late, with gsap: import it only with import().
import { gsap } from "gsap";

/** Builds the animation inside `root`, paused at its start. */
export function createDrawing(root: Element) {
  const moving: gsap.core.Animation[] = [];

  const context = gsap.context(() => {
    const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: "power2.out" } });
    const line = (part: string, at: number, duration: number) =>
      tl.fromTo(`[data-wire="${part}"]`, { strokeDashoffset: 100, autoAlpha: 1 }, { strokeDashoffset: 0, autoAlpha: 1, autoRound: false, duration, ease: "power1.inOut" }, at);
    const pop = (target: string, at: number, extra: gsap.TweenVars = {}) =>
      tl.fromTo(target, { scale: 0.3, autoAlpha: 0, transformOrigin: "50% 60%" }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(1.5)", ...extra }, at);
    const label = (part: string, from: number, until?: number) => {
      const target = `[data-label="${part}"]`;
      tl.fromTo(target, { clipPath: "inset(-30% 100% -30% 0)", autoAlpha: 1 }, { clipPath: "inset(-30% -5% -30% 0)", duration: 0.5, ease: "none" }, from);
      if (until) tl.to(target, { autoAlpha: 0, duration: 0.2 }, until);
    };
    const look = (x: number, y: number, at: number) => tl.to("[data-look]", { x, y, duration: 0.3 }, at);

    gsap.set("[data-wire], [data-arcs], [data-label]", { autoAlpha: 0 });
    gsap.set("[data-real], [data-chat], [data-rocket], [data-win], [data-flame]", { autoAlpha: 1 });

    tl.set("[data-look]", { x: 0, y: 9 }, 0);
    line("1", 0.5, 1);
    look(-13, 0, 1.1);
    tl.fromTo("[data-sketch]", { autoAlpha: 0, clipPath: "inset(100% 0 0 0)" }, { autoAlpha: 1, clipPath: "inset(-3% -3% -3% -3%)", duration: 0.9, ease: "none" }, 1.4);
    label("1", 1.8, 3.5);
    look(0, 9, 2.9);
    tl.fromTo("[data-real]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "power2.inOut" }, 3.4);
    tl.to("[data-sketch]", { autoAlpha: 0, duration: 0.1 }, 4.2);
    pop("[data-block]", 3.7, { stagger: 0.11 });
    label("2", 3.9);
    tl.fromTo("[data-bar]", { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 1.2, ease: "power1.inOut" }, 4.6);
    look(-13, -3, 4);
    line("2", 5.5, 0.6);
    pop("[data-chat]", 6);
    look(13, -6, 6);
    tl.set("[data-think]", { autoAlpha: 1 }, 6);
    tl.fromTo("[data-think] circle", { y: 0 }, { y: -24, duration: 0.24, repeat: 3, yoyo: true, stagger: 0.12, ease: "sine.inOut" }, 6.3);
    tl.to("[data-think]", { autoAlpha: 0, duration: 0.12 }, 7.5);
    tl.set("[data-answer] path", { autoAlpha: 0 }, 0);
    tl.fromTo("[data-answer] path", { strokeDashoffset: 100, autoAlpha: 1 }, { strokeDashoffset: 0, autoAlpha: 1, autoRound: false, duration: 0.4, stagger: 0.28, ease: "none", immediateRender: false }, 7.6);
    tl.fromTo("[data-spark]", { scale: 0, transformOrigin: "50% 50%", rotation: -90 }, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(1.6)" }, 7.5);
    label("3", 7.3);
    line("3", 8.7, 0.7);
    tl.fromTo("[data-stage]", { y: -90, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.17, ease: "power3.in" }, 9.2);
    look(13, 4, 9.2);
    tl.fromTo("[data-flame]", { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 0.5, duration: 0.3 }, 10.5);
    tl.fromTo("[data-rocket]", { x: 0, y: 0 }, { x: 5, duration: 0.05, repeat: 13, yoyo: true, ease: "none" }, 10.5);
    tl.to('[data-wire="3"]', { autoAlpha: 0, duration: 0.3 }, 10.6);
    tl.to("[data-flame]", { scaleY: 1.35, duration: 0.2 }, 11.15);
    // Far enough to leave a phone screen; the longer time keeps the launch itself at the preview's speed.
    tl.to("[data-rocket]", { y: -5000, duration: 1.867, ease: "power2.in" }, 11.2);
    label("4", 12.15);
    tl.to("[data-arcs]", { autoAlpha: 1, duration: 0.05 }, 11.5);
    tl.to("[data-dots]", { autoAlpha: 0, duration: 0.05 }, 11.5);
    tl.to('[data-win], [data-chat], [data-wire="1"], [data-wire="2"], [data-label="2"], [data-label="3"], [data-label="4"]', { autoAlpha: 0, duration: 0.5 }, 14.1);
    tl.to("[data-arcs]", { autoAlpha: 0, duration: 0.05 }, 14.5);
    tl.to("[data-dots]", { autoAlpha: 1, duration: 0.05 }, 14.5);
    tl.to({}, { duration: 0.5 }, 14.6);

    // The typing bob and the blink.
    const loop = { repeat: -1, yoyo: true, paused: true };
    // Its own timeline, so the wait is spent with the eyes open, and comes first.
    const blink = gsap
      .timeline({ repeat: -1, paused: true })
      .to("[data-look] ellipse", { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.07 }, 2.7)
      .to("[data-look] ellipse", { scaleY: 1, duration: 0.07 });
    moving.push(
      tl,
      gsap.to("[data-head]", { y: 7, rotation: 0.7, transformOrigin: "50% 100%", duration: 0.55, ease: "sine.inOut", ...loop }),
      gsap.to("[data-torso]", { y: 4, duration: 0.28, ease: "sine.inOut", ...loop }),
      gsap.to("[data-laptop]", { y: 2, duration: 0.14, ease: "sine.inOut", ...loop }),
      blink,
      gsap.to("[data-code]", { opacity: 0.55, duration: 0.5, ...loop }),
    );
  }, root);

  return {
    play: () => moving.forEach((animation) => animation.play()),
    pause: () => moving.forEach((animation) => animation.pause()),
    laugh: () =>
      context.add(() => {
        gsap.fromTo("[data-mouth]", { scaleY: 1, transformOrigin: "50% 0%" }, { scaleY: 1.35, duration: 0.1, repeat: 7, yoyo: true });
        gsap.fromTo("[data-brow]", { y: 0 }, { y: -16, duration: 0.15, repeat: 3, yoyo: true });
      }),
    revert: () => context.revert(),
  };
}
