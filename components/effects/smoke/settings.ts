export interface SmokeSettings {
  simResolution: number;
  dyeResolution: number;
  densityDissipation: number;
  velocityDissipation: number;
  pressure: number;
  pressureIterations: number;
  curl: number;
  splatRadius: number;
  splatForce: number;
  shading: boolean;
  maxPixelRatio: number;
  colorIntensity: number;
}

const DESKTOP: SmokeSettings = {
  simResolution: 128,
  dyeResolution: 1024,
  densityDissipation: 1.2,
  velocityDissipation: 0.98,
  pressure: 0.8,
  pressureIterations: 20,
  curl: 10,
  splatRadius: 0.25,
  splatForce: 6000,
  shading: true,
  maxPixelRatio: 2,
  colorIntensity: 0.3,
};

/** A size on screen in canvas pixels, with the pixel ratio capped. */
export function toCanvasPixels(size: number, { maxPixelRatio }: SmokeSettings): number {
  return Math.floor(size * Math.min(window.devicePixelRatio || 1, maxPixelRatio));
}

export function smokeSettings(isTouch: boolean): SmokeSettings {
  return isTouch
    ? { ...DESKTOP, simResolution: 64, dyeResolution: 256, pressureIterations: 12, maxPixelRatio: 1.25, colorIntensity: 0.22 }
    : DESKTOP;
}
