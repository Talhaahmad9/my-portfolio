// The fluid itself: its textures, one time step, a splat of colour and the picture on screen.
import { compileShader, createBlit, createDoubleFbo, createFbo, createProgram, type DoubleFbo, type Fbo, type Format, type GlSupport } from "./gl";
import type { SmokeSettings } from "./settings";
import * as shaders from "./shaders";

export interface Color {
  r: number;
  g: number;
  b: number;
}

export interface Splat {
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: Color;
}

export interface Simulation {
  /** Makes or resizes the textures to match the canvas. */
  resize(): void;
  splat(splat: Splat): void;
  step(dt: number): void;
  render(): void;
}

export function createSimulation(support: GlSupport, config: SmokeSettings): Simulation {
  const { gl, linearFiltering, rgba, rg, r } = support;
  // Without linear filtering the dye is smaller, flat, and filtered by the shader instead.
  const dyeResolution = linearFiltering ? config.dyeResolution : 256;
  const shading = linearFiltering && config.shading;

  const vertex = compileShader(gl, gl.VERTEX_SHADER, shaders.BASE_VERTEX);
  const program = (source: string, keywords?: string[]) =>
    createProgram(gl, vertex, compileShader(gl, gl.FRAGMENT_SHADER, source, keywords));

  const copy = program(shaders.COPY);
  const clear = program(shaders.CLEAR);
  const splatProgram = program(shaders.SPLAT);
  const advection = program(shaders.ADVECTION, linearFiltering ? [] : ["MANUAL_FILTERING"]);
  const divergenceProgram = program(shaders.DIVERGENCE);
  const curlProgram = program(shaders.CURL);
  const vorticity = program(shaders.VORTICITY);
  const pressureProgram = program(shaders.PRESSURE);
  const gradientSubtract = program(shaders.GRADIENT_SUBTRACT);
  const display = program(shaders.DISPLAY, shading ? ["SHADING"] : []);

  const blit = createBlit(gl);

  let dye: DoubleFbo | null = null;
  let velocity: DoubleFbo;
  let divergence: Fbo;
  let curl: Fbo;
  let pressure: DoubleFbo;

  function getResolution(resolution: number): { width: number; height: number } {
    let aspectRatio = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio;
    const min = Math.round(resolution);
    const max = Math.round(resolution * aspectRatio);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { width: max, height: min } : { width: min, height: max };
  }

  // Keeps what is in the texture that is read from.
  function resizeDoubleFbo(target: DoubleFbo, w: number, h: number, format: Format, filtering: number): void {
    if (target.width === w && target.height === h) return;
    const read = createFbo(support, w, h, format, filtering);
    copy.bind();
    gl.uniform1i(copy.uniforms.uTexture, target.read.attach(0));
    blit(read);
    target.read.dispose();
    target.write.dispose();
    target.read = read;
    target.write = createFbo(support, w, h, format, filtering);
    target.width = w;
    target.height = h;
    target.texelSizeX = 1.0 / w;
    target.texelSizeY = 1.0 / h;
  }

  function resize(): void {
    const simSize = getResolution(config.simResolution);
    const dyeSize = getResolution(dyeResolution);
    const filtering = linearFiltering ? gl.LINEAR : gl.NEAREST;
    gl.disable(gl.BLEND);

    if (!dye) {
      dye = createDoubleFbo(support, dyeSize.width, dyeSize.height, rgba, filtering);
      velocity = createDoubleFbo(support, simSize.width, simSize.height, rg, filtering);
    } else {
      resizeDoubleFbo(dye, dyeSize.width, dyeSize.height, rgba, filtering);
      resizeDoubleFbo(velocity, simSize.width, simSize.height, rg, filtering);
      // These hold nothing worth keeping, and are made again below.
      [divergence, curl, pressure.read, pressure.write].forEach((buffer) => buffer.dispose());
    }
    divergence = createFbo(support, simSize.width, simSize.height, r, gl.NEAREST);
    curl = createFbo(support, simSize.width, simSize.height, r, gl.NEAREST);
    pressure = createDoubleFbo(support, simSize.width, simSize.height, r, gl.NEAREST);
  }

  function correctRadius(radius: number): number {
    const aspectRatio = gl.canvas.width / gl.canvas.height;
    return aspectRatio > 1 ? radius * aspectRatio : radius;
  }

  function splat({ x, y, dx, dy, color }: Splat): void {
    if (!dye) return;
    splatProgram.bind();
    gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(splatProgram.uniforms.aspectRatio, gl.canvas.width / gl.canvas.height);
    gl.uniform2f(splatProgram.uniforms.point, x, y);
    gl.uniform3f(splatProgram.uniforms.color, dx * config.splatForce, dy * config.splatForce, 0.0);
    gl.uniform1f(splatProgram.uniforms.radius, correctRadius(config.splatRadius / 100.0));
    gl.uniform1f(splatProgram.uniforms.isDye, 0.0);
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0));
    gl.uniform3f(splatProgram.uniforms.color, color.r, color.g, color.b);
    gl.uniform1f(splatProgram.uniforms.isDye, 1.0);
    blit(dye.write);
    dye.swap();
  }

  function step(dt: number): void {
    if (!dye) return;
    gl.disable(gl.BLEND);
    curlProgram.bind();
    gl.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    vorticity.bind();
    gl.uniform2f(vorticity.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(vorticity.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(vorticity.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(vorticity.uniforms.curl, config.curl);
    gl.uniform1f(vorticity.uniforms.dt, dt);
    blit(velocity.write);
    velocity.swap();

    divergenceProgram.bind();
    gl.uniform2f(divergenceProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    clear.bind();
    gl.uniform1i(clear.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(clear.uniforms.value, config.pressure);
    blit(pressure.write);
    pressure.swap();

    pressureProgram.bind();
    gl.uniform2f(pressureProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < config.pressureIterations; i++) {
      gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    gradientSubtract.bind();
    gl.uniform2f(gradientSubtract.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(gradientSubtract.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(gradientSubtract.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    advection.bind();
    gl.uniform2f(advection.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    if (!linearFiltering) gl.uniform2f(advection.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    const velocityUnit = velocity.read.attach(0);
    gl.uniform1i(advection.uniforms.uVelocity, velocityUnit);
    gl.uniform1i(advection.uniforms.uSource, velocityUnit);
    gl.uniform1f(advection.uniforms.dt, dt);
    gl.uniform1f(advection.uniforms.dissipation, config.velocityDissipation);
    blit(velocity.write);
    velocity.swap();

    if (!linearFiltering) gl.uniform2f(advection.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(advection.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advection.uniforms.uSource, dye.read.attach(1));
    gl.uniform1f(advection.uniforms.dissipation, config.densityDissipation);
    blit(dye.write);
    dye.swap();
  }

  function render(): void {
    if (!dye) return;
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.BLEND);
    display.bind();
    if (shading) gl.uniform2f(display.uniforms.texelSize, 1.0 / gl.drawingBufferWidth, 1.0 / gl.drawingBufferHeight);
    gl.uniform1i(display.uniforms.uTexture, dye.read.attach(0));
    blit(null);
  }

  return { resize, splat, step, render };
}
