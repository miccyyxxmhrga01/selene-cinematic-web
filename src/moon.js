import surface from './assets/lroc.webp'
import terrain from './assets/lola.jpg'
import shader from './moon.frag?raw'
import { createCanvasMoon } from './canvas-moon.js'

const vertex = `#version 300 es
out vec2 xy;
void main() {
  xy = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(xy, 0., 1.);
}`

async function readMap(src) {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

function compile(gl, source, type) {
  const part = gl.createShader(type)
  gl.shaderSource(part, source)
  gl.compileShader(part)
  if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part))
  return part
}

export async function createMoon(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false })
  const maps = await Promise.all([readMap(surface), readMap(terrain)])
  if (!gl) return createCanvasMoon(canvas, maps)
  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, vertex, gl.VERTEX_SHADER))
  gl.attachShader(program, compile(gl, shader, gl.FRAGMENT_SHADER))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const sun = gl.getUniformLocation(program, 'sun')
  const angle = gl.getUniformLocation(program, 'rotation')
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
  maps.forEach((map, i) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, map)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(gl.getUniformLocation(program, i ? 'relief' : 'albedo'), i)
  })
  return ({lon, lat, phase, tilt}) => {
    const angleToSun = Math.sin(phase)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform3f(sun, angleToSun * Math.cos(tilt), angleToSun * Math.sin(tilt), Math.cos(phase))
    gl.uniform2f(angle, lon, lat)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
