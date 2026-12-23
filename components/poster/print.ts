/**
 * The poster look prints every picture with one screen of dots at 45 degrees.
 * This file is that screen: a WebGL2 shader that turns grey pictures into dots
 * at the size they are shown, so the dots stay sharp on every display.
 */

export type Box = [x: number, y: number, width: number, height: number]
type Slot = "off" | "lit" | "map" | "sheet" | "eye"
const SLOTS: Slot[] = ["off", "lit", "map", "sheet", "eye"]

/** What one print looks like. Lengths are CSS pixels. */
export interface PrintSettings {
  /** 1 also prints the dark room around the picture, 0 only the picture. */
  scene: 0 | 1
  /** Distance between two dots. */
  pitch: number
  /** 0 = the picture with its lamps off, 1 = on. */
  lamp: number
  /** How far the paper (or cloth) has run through, in sheets. */
  feed: number
  /** How many sheets lie along the whole way the map describes. */
  sheets: number
  /** Light behind the picture: its place (0 to 1 each) and strength. */
  glow: [x: number, y: number, strength: number]
  at: Box
  eyeAt: Box
}

/** A picture alone, without room, paper or second picture. */
export const PLAIN = { scene: 0, lamp: 1, feed: 0, sheets: 1, glow: [0, 0, 0], eyeAt: [0, 0, 1, 1] } satisfies Partial<PrintSettings>

export interface Printer {
  picture(slot: Slot, image: TexImageSource): void
  print(width: number, height: number, settings: PrintSettings): void
}

const VERTEX = `#version 300 es
in vec2 corner;
void main(){gl_Position=vec4(corner,0,1);}`

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 size;
uniform float dpr,pitch,lamp,feed,scene,sheets;
uniform vec3 glow;
uniform vec4 at,eyeAt;
uniform sampler2D off,lit,map,sheet,eye;

float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
bool inside(vec2 q){return all(greaterThan(q,vec2(0)))&&all(lessThan(q,vec2(1)));}

void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/dpr;
  float light=-1.,cover=0.;
  if(scene>.5){
    light=.07;
    vec2 e=(p-eyeAt.xy)/eyeAt.zw;
    if(inside(e)){
      vec4 c=texture(eye,e);
      float fade=smoothstep(0.,.35,e.x)*smoothstep(1.,.6,e.y);
      light+=c.r*c.a*.24*fade*(.55+.6*lamp);
    }
    light+=lamp*glow.z*exp(-length((p-at.xy-at.zw*glow.xy)*vec2(.8,1.5))/(at.z*.11));
  }
  else if(glow.z>0.)light=glow.z*exp(-length(p-at.xy-at.zw*glow.xy)/(at.z*.16));
  vec2 q=(p-at.xy)/at.zw;
  if(inside(q)){
    vec4 c=mix(texture(off,q),texture(lit,q),lamp);
    if(scene>.5){
      // The map says which spot of the running paper shows here:
      // red = across, green and blue = high and low byte of the way along.
      vec4 spot=texture(map,q);
      if(spot.a>.5){
        float along=(floor(spot.g*255.+.5)+spot.b)/255.;
        c.r*=1.15*textureLod(sheet,vec2(spot.r,fract(along*sheets+feed)),.4).r;
      }
    }
    light=mix(light,clamp((c.r-.05)*1.28+.04,0.,1.),c.a);
    cover=smoothstep(.4,.6,c.a);
  }
  vec2 r=mat2(.7071,.7071,-.7071,.7071)*p*6.28318/pitch;
  float dots=.5+.25*(cos(r.x)+cos(r.y));
  float soft=1.6/(pitch*dpr);
  float ink=smoothstep(-soft,soft,light-mix(.03,.93,dots));
  if(scene>.5&&hash(floor(p/1.6))>.99955){ink=1.;light=max(light,.6);}
  float tone=mix(.2,.953,smoothstep(.05,.42,light));
  vec3 rgb=mix(vec3(.043),vec3(tone),ink);
  float a=max(cover,ink);
  color=vec4(rgb*a,a);
}`

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

function buildProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/** One triangle that covers the whole canvas. */
function coverCanvas(gl: WebGL2RenderingContext, program: WebGLProgram) {
  const corner = gl.getAttribLocation(program, "corner")
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
}

/** One clear pixel, so a slot nobody fills prints nothing. */
function emptyTexture(gl: WebGL2RenderingContext, unit: number): WebGLTexture {
  const texture = gl.createTexture()!
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  return texture
}

function setSampling(gl: WebGL2RenderingContext, slot: Slot) {
  const wrap = slot === "sheet" ? gl.REPEAT : gl.CLAMP_TO_EDGE
  // The map holds coordinates, not colours: blending two of them points nowhere.
  const near = slot === "map" ? gl.NEAREST : gl.LINEAR
  const far = slot === "map" ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, far)
}

/** A printer for one canvas, or null where the browser has no WebGL2. */
export function createPrinter(canvas: HTMLCanvasElement): Printer | null {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true })
  const program = gl && buildProgram(gl)
  if (!gl || !program) return null

  gl.useProgram(program)
  coverCanvas(gl, program)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const textures = SLOTS.map((slot, unit) => {
    gl.uniform1i(uniform(slot), unit)
    return emptyTexture(gl, unit)
  })
  const numbers = (["scene", "pitch", "lamp", "feed", "sheets"] as const).map((n) => [n, uniform(n)] as const)
  const boxes = (["at", "eyeAt"] as const).map((n) => [n, uniform(n)] as const)
  const [size, ratio, glow] = [uniform("size"), uniform("dpr"), uniform("glow")]

  return {
    picture(slot, image) {
      const unit = SLOTS.indexOf(slot)
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, textures[unit])
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.generateMipmap(gl.TEXTURE_2D)
      setSampling(gl, slot)
    },
    print(width, height, settings) {
      const dpr = pixelRatio()
      fitCanvas(canvas, width, height)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size, canvas.width, canvas.height)
      gl.uniform1f(ratio, dpr)
      for (const [name, location] of numbers) gl.uniform1f(location, settings[name])
      gl.uniform3f(glow, ...settings.glow)
      for (const [name, location] of boxes) gl.uniform4f(location, ...settings[name])
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

/** Above 2 the dots look the same and only cost time. */
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2)

/** Gives a canvas as many pixels as its box has on this display. */
export function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  const w = Math.round(width * pixelRatio())
  const h = Math.round(height * pixelRatio())
  if (canvas.width === w && canvas.height === h) return
  canvas.width = w
  canvas.height = h
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Image did not load: ${src}`))
    image.src = src
  })
}
