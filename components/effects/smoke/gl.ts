// WebGL setup: the context, the texture formats it can draw into, shader programs and framebuffers.
export type Gl = WebGLRenderingContext | WebGL2RenderingContext;

export interface Format {
  internalFormat: number;
  format: number;
}

export interface GlSupport {
  gl: Gl;
  rgba: Format;
  rg: Format;
  r: Format;
  texType: number;
  linearFiltering: boolean;
}

export interface Program {
  uniforms: Record<string, WebGLUniformLocation | null>;
  bind(): void;
}

export interface Fbo {
  fbo: WebGLFramebuffer | null;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach(unit: number): number;
  /** Frees the texture and framebuffer. */
  dispose(): void;
}

export interface DoubleFbo {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: Fbo;
  write: Fbo;
  swap(): void;
}

function canRenderTo(gl: Gl, internalFormat: number, format: number, type: number): boolean {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
}

/** The first of the candidates the device can draw into, narrowest first. */
function firstSupported(gl: Gl, type: number, candidates: Format[]): Format | null {
  return candidates.find((c) => canRenderTo(gl, c.internalFormat, c.format, type)) ?? null;
}

/** Returns null when the browser has no WebGL, or none that can draw into float textures. */
export function getSupport(canvas: HTMLCanvasElement): GlSupport | null {
  const params: WebGLContextAttributes = { alpha: true, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };
  const gl2 = canvas.getContext("webgl2", params);
  const gl: Gl | null = gl2 ?? canvas.getContext("webgl", params);
  if (!gl) return null;

  let texType: number | undefined;
  let linearFiltering: boolean;
  if (gl2) {
    gl2.getExtension("EXT_color_buffer_float");
    linearFiltering = Boolean(gl2.getExtension("OES_texture_float_linear"));
    texType = gl2.HALF_FLOAT;
  } else {
    texType = gl.getExtension("OES_texture_half_float")?.HALF_FLOAT_OES;
    linearFiltering = Boolean(gl.getExtension("OES_texture_half_float_linear"));
  }
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  if (texType === undefined) return null;

  let rgba: Format | null;
  let rg: Format | null;
  let r: Format | null;
  if (gl2) {
    const wide = { internalFormat: gl2.RGBA16F, format: gl2.RGBA };
    const two = { internalFormat: gl2.RG16F, format: gl2.RG };
    const one = { internalFormat: gl2.R16F, format: gl2.RED };
    rgba = firstSupported(gl2, texType, [wide]);
    rg = firstSupported(gl2, texType, [two, wide]);
    r = firstSupported(gl2, texType, [one, two, wide]);
  } else {
    const plain = [{ internalFormat: gl.RGBA, format: gl.RGBA }];
    rgba = firstSupported(gl, texType, plain);
    rg = firstSupported(gl, texType, plain);
    r = firstSupported(gl, texType, plain);
  }
  return rgba && rg && r ? { gl, rgba, rg, r, texType, linearFiltering } : null;
}

export function compileShader(gl: Gl, type: number, source: string, keywords: string[] = []): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create a shader.");
  gl.shaderSource(shader, keywords.map((k) => `#define ${k}\n`).join("") + source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(shader));
  return shader;
}

export function createProgram(gl: Gl, vertex: WebGLShader, fragment: WebGLShader): Program {
  const program = gl.createProgram();
  if (!program) throw new Error("Could not create a shader program.");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.warn(gl.getProgramInfoLog(program));

  const uniforms: Program["uniforms"] = {};
  const count: number = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)?.name;
    if (name) uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { uniforms, bind: () => gl.useProgram(program) };
}

/** Sets up the one rectangle every pass draws, and returns the function that draws it into a target. */
export function createBlit(gl: Gl): (target: Fbo | null) => void {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  return (target) => {
    if (target) gl.viewport(0, 0, target.width, target.height);
    else gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  };
}

export function createFbo({ gl, texType }: GlSupport, w: number, h: number, { internalFormat, format }: Format, filtering: number): Fbo {
  gl.activeTexture(gl.TEXTURE0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, texType, null);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT);

  return {
    fbo,
    width: w,
    height: h,
    texelSizeX: 1.0 / w,
    texelSizeY: 1.0 / h,
    attach(unit) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      return unit;
    },
    dispose() {
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(texture);
    },
  };
}

export function createDoubleFbo(support: GlSupport, w: number, h: number, format: Format, filtering: number): DoubleFbo {
  const first = createFbo(support, w, h, format, filtering);
  const second = createFbo(support, w, h, format, filtering);
  return {
    width: w,
    height: h,
    texelSizeX: first.texelSizeX,
    texelSizeY: first.texelSizeY,
    read: first,
    write: second,
    swap() {
      [this.read, this.write] = [this.write, this.read];
    },
  };
}
