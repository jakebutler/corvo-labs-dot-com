/**
 * Raven rig: a single cut-out image drawn as a soft-weighted WebGL mesh.
 *
 * Each pose is one transparent texture. Instead of slicing it into separate
 * layers, every mesh vertex carries a weight per deformer (head, face, tail,
 * chest, body, plus pose-specific extras) and the deformers bend the paper in
 * place. Eyes are drawn procedurally on top so pupils and lids can move.
 *
 * No dependencies; WebGL2 when available, WebGL1 otherwise.
 */

export interface RigPart {
  /** point the part rotates around */
  pivot: number[]
  /** a point inside the part: sets which side of the cut line moves */
  toward: number[]
  /** point on the cut line, defaults to the pivot */
  cut?: number[]
  /** half-width in px of the soft band across the cut line */
  band?: number
  /** optional [cx, cy, rx, ry, rotDeg] limit so the part cannot grab distant pixels */
  area?: number[]
}

export interface RigMotion {
  type: string
  deg?: number
  dx?: number
  dy?: number
  period?: number
  phase?: number
}

export interface RigExtra extends RigPart {
  id: string
  motion: RigMotion
}

export interface RigEye {
  x: number
  y: number
  rx: number
  ry: number
  /** pupil radius and its resting offset from the eye centre */
  pr: number
  dx: number
  dy: number
  /** feather colour around the eye, sampled from the artwork, used for the lid */
  skin?: number[]
}

export interface RavenRig {
  w: number
  h: number
  /** 1 = beak points right, -1 = left, 0 = facing the viewer */
  facing: number
  hop?: boolean
  gaze?: string
  amp?: { lean?: number; look?: number }
  head: RigPart
  /** [x, y, radius] of the face: features here slide further than the outline when the head turns */
  face: number[]
  body: RigPart
  /** [cx, cy, rx, ry, rotDeg] of the chest, which swells when breathing */
  chest: number[]
  tail?: RigPart
  parts?: RigExtra[]
  eyes: RigEye[]
}

/** One frame of animation state, produced by the puppet and consumed by the renderer. */
export interface RavenFrame {
  headRot: number
  faceX: number
  faceY: number
  bodyRot: number
  breath: number
  puff: number
  squash: number
  lift: number
  tailRot: number
  parts: { rot: number; dx: number; dy: number }[]
  /** 0 open, 1 closed */
  blink: number
  /** resting lid height 0..1 and its slope toward the beak, for expressions */
  lid: number
  lidTilt: number
  /** gaze -1..1, and how much it overrides the drawn resting gaze */
  pupilX: number
  pupilY: number
  attention: number
}

export function restFrame(rig: RavenRig): RavenFrame {
  return {
    headRot: 0,
    faceX: 0,
    faceY: 0,
    bodyRot: 0,
    breath: 0,
    puff: 0,
    squash: 0,
    lift: 0,
    tailRot: 0,
    parts: (rig.parts ?? []).map(() => ({ rot: 0, dx: 0, dy: 0 })),
    blink: 0,
    lid: 0,
    lidTilt: 0,
    pupilX: 0,
    pupilY: 0,
    attention: 0,
  }
}

/** Extra canvas around the artwork, as a fraction of its size, so motion is never clipped. */
export const RAVEN_PAD = 0.14

const CELL = 14 // mesh cell size in texture px
const FIXED = 5 // weights before the per-part ones: head, face, tail, chest, body

function smooth(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function ellipseWeight(e: number[], x: number, y: number): number {
  const rot = ((e[4] ?? 0) * Math.PI) / 180
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  const dx = x - e[0]
  const dy = y - e[1]
  const u = (dx * c + dy * s) / e[2]
  const v = (-dx * s + dy * c) / e[3]
  return 1 - smooth(0.75, 1, Math.hypot(u, v))
}

function partWeight(p: RigPart | undefined, x: number, y: number): number {
  if (!p) return 0
  const cut = p.cut ?? p.pivot
  let ux = p.toward[0] - cut[0]
  let uy = p.toward[1] - cut[1]
  const n = Math.hypot(ux, uy) || 1
  ux /= n
  uy /= n
  const band = p.band ?? 30
  let w = smooth(-band, band, (x - cut[0]) * ux + (y - cut[1]) * uy)
  if (p.area) w *= ellipseWeight(p.area, x, y)
  return w
}

function weightsAt(rig: RavenRig, x: number, y: number, out: Float32Array, o: number): void {
  const head = partWeight(rig.head, x, y)
  const [fx, fy, fr] = rig.face
  const sigma = fr * 0.6
  out[o] = head
  out[o + 1] = head * Math.exp(-((x - fx) ** 2 + (y - fy) ** 2) / (2 * sigma * sigma))
  out[o + 2] = partWeight(rig.tail, x, y)
  out[o + 3] = ellipseWeight(rig.chest, x, y)
  out[o + 4] = partWeight(rig.body, x, y)
  const parts = rig.parts ?? []
  for (let i = 0; i < parts.length; i++) out[o + FIXED + i] = partWeight(parts[i], x, y)
}

/** Moves one rest-pose point through every deformer, leaf first so children ride their parents. */
function deform(
  rig: RavenRig,
  f: RavenFrame,
  x: number,
  y: number,
  w: Float32Array,
  o: number,
  out: Float32Array,
  oi: number,
): void {
  const wHead = w[o]
  const wFace = w[o + 1]
  const wTail = w[o + 2]
  const wChest = w[o + 3]
  const wBody = w[o + 4]

  x += wFace * f.faceX
  y += wFace * f.faceY

  if (wHead > 0 && f.headRot !== 0) {
    const a = f.headRot * wHead
    const c = Math.cos(a)
    const s = Math.sin(a)
    const dx = x - rig.head.pivot[0]
    const dy = y - rig.head.pivot[1]
    x = rig.head.pivot[0] + dx * c - dy * s
    y = rig.head.pivot[1] + dx * s + dy * c
  }

  const parts = rig.parts
  if (parts) {
    for (let i = 0; i < parts.length; i++) {
      const wp = w[o + FIXED + i]
      if (wp <= 0) continue
      const m = f.parts[i]
      if (m.rot !== 0) {
        const a = m.rot * wp
        const c = Math.cos(a)
        const s = Math.sin(a)
        const dx = x - parts[i].pivot[0]
        const dy = y - parts[i].pivot[1]
        x = parts[i].pivot[0] + dx * c - dy * s
        y = parts[i].pivot[1] + dx * s + dy * c
      }
      x += m.dx * wp
      y += m.dy * wp
    }
  }

  if (rig.tail && wTail > 0 && f.tailRot !== 0) {
    const a = f.tailRot * wTail
    const c = Math.cos(a)
    const s = Math.sin(a)
    const dx = x - rig.tail.pivot[0]
    const dy = y - rig.tail.pivot[1]
    x = rig.tail.pivot[0] + dx * c - dy * s
    y = rig.tail.pivot[1] + dx * s + dy * c
  }

  if (wChest > 0) {
    x += wChest * (x - rig.chest[0]) * (f.breath * 0.01 + f.puff * 0.05)
    y += wChest * (y - rig.chest[1]) * (f.breath * 0.016 + f.puff * 0.035)
  }
  // the head rides the chest as it fills
  y -= wHead * f.breath * rig.face[2] * 0.028

  if (wBody > 0) {
    const px = rig.body.pivot[0]
    const py = rig.body.pivot[1]
    if (f.bodyRot !== 0) {
      const a = f.bodyRot * wBody
      const c = Math.cos(a)
      const s = Math.sin(a)
      const dx = x - px
      const dy = y - py
      x = px + dx * c - dy * s
      y = py + dx * s + dy * c
    }
    if (f.squash !== 0) {
      x = px + (x - px) * (1 + f.squash * 0.5 * wBody)
      y = py + (y - py) * (1 - f.squash * wBody)
    }
  }

  out[oi] = x
  out[oi + 1] = y - f.lift
}

const MESH_VS = `
attribute vec2 aPos;
attribute vec2 aUv;
uniform vec4 uView;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPos.x * uView.x + uView.z, aPos.y * uView.y + uView.w, 0.0, 1.0);
}`

const MESH_FS = `
precision mediump float;
uniform sampler2D uTex;
varying vec2 vUv;
void main() {
  gl_FragColor = texture2D(uTex, vUv);
}`

const EYE_VS = `
attribute vec2 aPos;
attribute vec2 aLocal;
uniform vec4 uView;
varying vec2 vL;
void main() {
  vL = aLocal;
  gl_Position = vec4(aPos.x * uView.x + uView.z, aPos.y * uView.y + uView.w, 0.0, 1.0);
}`

// A paper eye: feather-coloured patch over the drawn eye, ink outline, white disc,
// pupil with a soft cast shadow, and a lid that slides down from the top.
const EYE_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vL;
uniform vec2 uR;
uniform vec2 uS;
uniform vec3 uPupil;
uniform float uBlink;
uniform float uTilt;
uniform float uAA;
uniform vec3 uWhite;
uniform vec3 uFeather;
uniform vec3 uInk;
float sdE(vec2 p, vec2 r) { return (length(p / r) - 1.0) * min(r.x, r.y); }
void main() {
  float aS = 1.0 - smoothstep(-2.5, 0.5, sdE(vL, uS));
  float dW = sdE(vL, uR);
  float aW = 1.0 - smoothstep(-uAA, uAA, dW);
  float aRing = 1.0 - smoothstep(-uAA, uAA, dW - 2.0);
  float lidY = mix(-uR.y - 3.0, uR.y + 3.0, uBlink) + uTilt * vL.x;
  float open = smoothstep(-uAA, uAA, vL.y - lidY);
  vec3 col = mix(uFeather, uInk, aRing * 0.8 * open);
  vec3 eye = uWhite * (1.0 - 0.16 * (1.0 - smoothstep(0.0, uR.y * 0.55, vL.y - lidY)));
  vec2 pd = vL - uPupil.xy;
  eye = mix(eye, uInk, 0.3 * (1.0 - smoothstep(-1.0, 2.5, length(pd - vec2(0.7, 1.3)) - uPupil.z)));
  col = mix(col, eye, aW * open);
  float aP = 1.0 - smoothstep(-uAA, uAA, length(pd) - uPupil.z);
  col = mix(col, uInk, aP * open);
  float arc = uR.y * 0.3 - (vL.x * vL.x) / (uR.x * uR.x) * uR.y * 0.3;
  float crease = (1.0 - smoothstep(0.7, 0.7 + uAA * 2.0, abs(vL.y - arc)))
    * smoothstep(0.6, 1.0, uBlink)
    * (1.0 - smoothstep(uR.x * 0.8, uR.x * 1.05, abs(vL.x)));
  col = mix(col, uFeather * 2.4 + 0.04, crease * 0.6);
  gl_FragColor = vec4(col * aS, aS);
}`

const WHITE = [243 / 255, 240 / 255, 233 / 255]
const FEATHER = [31 / 255, 33 / 255, 38 / 255]
const INK = [14 / 255, 15 / 255, 18 / 255]

function compile(gl: WebGLRenderingContext, vs: string, fs: string): WebGLProgram {
  const make = (type: number, src: string) => {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(`raven shader: ${gl.getShaderInfoLog(sh)}`)
    }
    return sh
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, make(gl.VERTEX_SHADER, vs))
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, fs))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(`raven program: ${gl.getProgramInfoLog(prog)}`)
  }
  return prog
}

export class RavenRenderer {
  readonly rig: RavenRig
  private gl: WebGLRenderingContext
  private canvas: HTMLCanvasElement
  private meshProg: WebGLProgram
  private eyeProg: WebGLProgram
  private texture: WebGLTexture
  private posBuf: WebGLBuffer
  private uvBuf: WebGLBuffer
  private idxBuf: WebGLBuffer
  private eyeBuf: WebGLBuffer
  private rest: Float32Array
  private pos: Float32Array
  private weights: Float32Array
  private stride: number
  private indexCount: number
  private eyeWeights: Float32Array
  private eyeData = new Float32Array(16)
  private tmp = new Float32Array(6)
  private view = new Float32Array(4)
  private loc: Record<string, WebGLUniformLocation | null> = {}
  private attr: Record<string, number> = {}

  constructor(canvas: HTMLCanvasElement, rig: RavenRig, image: TexImageSource) {
    const opts: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: true }
    const gl2 = canvas.getContext('webgl2', opts) as WebGL2RenderingContext | null
    const gl = (gl2 ?? canvas.getContext('webgl', opts)) as WebGLRenderingContext | null
    if (!gl) throw new Error('raven: WebGL unavailable')
    this.gl = gl
    this.canvas = canvas
    this.rig = rig

    this.meshProg = compile(gl, MESH_VS, MESH_FS)
    this.eyeProg = compile(gl, EYE_VS, EYE_FS)
    for (const name of ['uView', 'uTex']) this.loc[`m.${name}`] = gl.getUniformLocation(this.meshProg, name)
    for (const name of ['uView', 'uR', 'uS', 'uPupil', 'uBlink', 'uTilt', 'uAA', 'uWhite', 'uFeather', 'uInk']) {
      this.loc[`e.${name}`] = gl.getUniformLocation(this.eyeProg, name)
    }
    this.attr['m.aPos'] = gl.getAttribLocation(this.meshProg, 'aPos')
    this.attr['m.aUv'] = gl.getAttribLocation(this.meshProg, 'aUv')
    this.attr['e.aPos'] = gl.getAttribLocation(this.eyeProg, 'aPos')
    this.attr['e.aLocal'] = gl.getAttribLocation(this.eyeProg, 'aLocal')

    // mesh
    const cols = Math.max(2, Math.ceil(rig.w / CELL))
    const rows = Math.max(2, Math.ceil(rig.h / CELL))
    const count = (cols + 1) * (rows + 1)
    this.stride = FIXED + (rig.parts?.length ?? 0)
    this.rest = new Float32Array(count * 2)
    this.pos = new Float32Array(count * 2)
    this.weights = new Float32Array(count * this.stride)
    const uv = new Float32Array(count * 2)
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const k = j * (cols + 1) + i
        const x = (i / cols) * rig.w
        const y = (j / rows) * rig.h
        this.rest[k * 2] = x
        this.rest[k * 2 + 1] = y
        uv[k * 2] = i / cols
        uv[k * 2 + 1] = j / rows
        weightsAt(rig, x, y, this.weights, k * this.stride)
      }
    }
    const idx = new Uint16Array(cols * rows * 6)
    let n = 0
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i
        const b = a + 1
        const c = a + cols + 1
        const d = c + 1
        idx[n++] = a
        idx[n++] = c
        idx[n++] = b
        idx[n++] = b
        idx[n++] = c
        idx[n++] = d
      }
    }
    this.indexCount = n

    this.posBuf = gl.createBuffer()!
    this.uvBuf = gl.createBuffer()!
    this.idxBuf = gl.createBuffer()!
    this.eyeBuf = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf)
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)

    // eyes follow the mesh: weights at the centre and two nearby points give a local frame
    this.eyeWeights = new Float32Array(rig.eyes.length * 3 * this.stride)
    rig.eyes.forEach((e, i) => {
      const o = i * 3 * this.stride
      weightsAt(rig, e.x, e.y, this.eyeWeights, o)
      weightsAt(rig, e.x + 4, e.y, this.eyeWeights, o + this.stride)
      weightsAt(rig, e.x, e.y + 4, this.eyeWeights, o + this.stride * 2)
    })

    // texture
    this.texture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1)
    // an upload can fail without throwing (out of memory, a texture too large for the GPU):
    // clear the error flag, then check it, so the caller keeps the plain image instead
    for (let i = 0; i < 8 && gl.getError() !== gl.NO_ERROR; i++);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    if (gl2) {
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    }
    if (gl.getError() !== gl.NO_ERROR) {
      gl.deleteTexture(this.texture)
      throw new Error('raven: the texture did not upload')
    }

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.disable(gl.DEPTH_TEST)

    const padX = rig.w * RAVEN_PAD
    const padY = rig.h * RAVEN_PAD
    this.view[0] = 2 / (rig.w + 2 * padX)
    this.view[1] = -2 / (rig.h + 2 * padY)
    this.view[2] = (2 * padX) / (rig.w + 2 * padX) - 1
    this.view[3] = 1 - (2 * padY) / (rig.h + 2 * padY)
  }

  /** Size of the backing store in device pixels. */
  resize(width: number, height: number): void {
    const w = Math.max(1, Math.round(width))
    const h = Math.max(1, Math.round(height))
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
    }
  }

  draw(f: RavenFrame): void {
    const { gl, rig } = this
    if (gl.isContextLost()) return
    const count = this.rest.length / 2
    for (let k = 0; k < count; k++) {
      deform(rig, f, this.rest[k * 2], this.rest[k * 2 + 1], this.weights, k * this.stride, this.pos, k * 2)
    }

    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    gl.useProgram(this.meshProg)
    gl.uniform4fv(this.loc['m.uView'], this.view)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.uniform1i(this.loc['m.uTex'], 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf)
    gl.bufferData(gl.ARRAY_BUFFER, this.pos, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(this.attr['m.aPos'])
    gl.vertexAttribPointer(this.attr['m.aPos'], 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf)
    gl.enableVertexAttribArray(this.attr['m.aUv'])
    gl.vertexAttribPointer(this.attr['m.aUv'], 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf)
    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0)

    if (rig.eyes.length) this.drawEyes(f)
  }

  private drawEyes(f: RavenFrame): void {
    const { gl, rig, tmp } = this
    gl.useProgram(this.eyeProg)
    gl.uniform4fv(this.loc['e.uView'], this.view)
    gl.uniform3fv(this.loc['e.uWhite'], WHITE)
    gl.uniform3fv(this.loc['e.uInk'], INK)
    gl.uniform1f(this.loc['e.uAA'], (0.75 * (rig.w * (1 + 2 * RAVEN_PAD))) / this.canvas.width)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.eyeBuf)
    gl.enableVertexAttribArray(this.attr['e.aPos'])
    gl.enableVertexAttribArray(this.attr['e.aLocal'])

    const lid = Math.min(1, f.lid + f.blink * (1 - f.lid))
    for (let i = 0; i < rig.eyes.length; i++) {
      const e = rig.eyes[i]
      const o = i * 3 * this.stride
      deform(rig, f, e.x, e.y, this.eyeWeights, o, tmp, 0)
      deform(rig, f, e.x + 4, e.y, this.eyeWeights, o + this.stride, tmp, 2)
      deform(rig, f, e.x, e.y + 4, this.eyeWeights, o + this.stride * 2, tmp, 4)
      const cx = tmp[0]
      const cy = tmp[1]
      const ax = (tmp[2] - cx) / 4
      const ay = (tmp[3] - cy) / 4
      const bx = (tmp[4] - cx) / 4
      const by = (tmp[5] - cy) / 4

      // socket patch must cover the drawn eye, pupil included
      const sx = Math.max(e.rx, Math.abs(e.dx) + e.pr) + 3.5
      const sy = Math.max(e.ry, Math.abs(e.dy) + e.pr) + 3.5
      const half = Math.max(sx, sy) + 2
      const d = this.eyeData
      let n = 0
      for (const [lx, ly] of [[-half, -half], [half, -half], [-half, half], [half, half]]) {
        d[n++] = cx + ax * lx + bx * ly
        d[n++] = cy + ay * lx + by * ly
        d[n++] = lx
        d[n++] = ly
      }
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW)
      gl.vertexAttribPointer(this.attr['e.aPos'], 2, gl.FLOAT, false, 16, 0)
      gl.vertexAttribPointer(this.attr['e.aLocal'], 2, gl.FLOAT, false, 16, 8)

      // gaze: blend from the drawn resting pupil toward the live look direction
      const rangeX = e.rx * 0.62
      const rangeY = e.ry * 0.62
      const idle = 1 - f.attention
      let px = e.dx * idle + f.pupilX * rangeX * (f.attention + idle * 0.45)
      let py = e.dy * idle + f.pupilY * rangeY * (f.attention + idle * 0.45)
      const limit = Math.max(Math.hypot(e.dx, e.dy), Math.min(rangeX, rangeY)) + 0.5
      const len = Math.hypot(px, py)
      if (len > limit) {
        px *= limit / len
        py *= limit / len
      }

      // lids slope down toward the beak
      const inner = rig.facing !== 0 ? rig.facing : Math.sign(rig.face[0] - e.x) || 1
      const skin = e.skin
      if (skin) gl.uniform3f(this.loc['e.uFeather'], skin[0] / 255, skin[1] / 255, skin[2] / 255)
      else gl.uniform3fv(this.loc['e.uFeather'], FEATHER)
      gl.uniform2f(this.loc['e.uR'], e.rx, e.ry)
      gl.uniform2f(this.loc['e.uS'], sx, sy)
      gl.uniform3f(this.loc['e.uPupil'], px, py, e.pr)
      gl.uniform1f(this.loc['e.uBlink'], lid)
      gl.uniform1f(this.loc['e.uTilt'], f.lidTilt * inner * (1 - f.blink))
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
  }

  dispose(): void {
    const { gl } = this
    gl.deleteTexture(this.texture)
    gl.deleteBuffer(this.posBuf)
    gl.deleteBuffer(this.uvBuf)
    gl.deleteBuffer(this.idxBuf)
    gl.deleteBuffer(this.eyeBuf)
    gl.deleteProgram(this.meshProg)
    gl.deleteProgram(this.eyeProg)
  }
}
