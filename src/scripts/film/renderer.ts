import vertexSource from './token.vert.glsl?raw';
import fragmentSource from './token.frag.glsl?raw';
import { makeStamp, tokenMesh } from './geometry';

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message ?? 'Could not create token material');
  }
  return shader;
}

function smooth(value: number) {
  const n = Math.min(1, Math.max(0, value));
  return n * n * (3 - 2 * n);
}

export function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) return null;
  const gl = context;
  const program = gl.createProgram()!;
  const vs = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Could not link shaders');
  }
  gl.useProgram(program);
  const { vertices, indices } = tokenMesh();
  const tokens = new Float32Array(64 * 8);
  const mesh = gl.createBuffer();
  const index = gl.createBuffer();
  const instances = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  for (let n=0; n<2; n++) {
    gl.enableVertexAttribArray(n);
    gl.vertexAttribPointer(n,3,gl.FLOAT,false,24,n*12);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,instances);
  gl.bufferData(gl.ARRAY_BUFFER,tokens.byteLength,gl.DYNAMIC_DRAW);
  for (let n=0; n<2; n++) {
    gl.enableVertexAttribArray(n+2);
    gl.vertexAttribPointer(n+2,4,gl.FLOAT,false,32,n*16);
    gl.vertexAttribDivisor(n+2,1);
  }
  const stamp = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,stamp);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeStamp());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0,0,0,0);
  const uniforms = ['time','camera','lens','center','targetHeight'].map(name => gl.getUniformLocation(program, name));
  const [time,camera,lens,center,target] = uniforms;

  let total = 0, portrait = false, aspect = 1;
  function token(x: number, y: number, z: number, size: number, turn: number, tilt: number, roll: number, shade: number) {
    tokens.set([x,y,z,size,turn,tilt,roll,shade],total*8);
    total++;
  }

  function stack(x: number,z: number,scale: number,count: number,turn: number,brightness: number) {
    for (let i=0; i<count; i++) {
      const amount = smooth(count - i);
      const top = (.102 + i*.206)*scale;
      const light = brightness * (.47 + .53 * (i+1)/count);
      token(x,top,z,scale*amount,turn+.04*i,0,0,light);
    }
  }

  function draw(t: number, mouse: number) {
    // Loop from a single credit through a rising stack and back. Easing holds
    // a stable silhouette while each metric is on screen.
    const build = smooth((t-4.1)/3.35) * (1-smooth((t-10.45)/2.6))
                + smooth((t-16.05)/3.2) * (1-smooth((t-21.7)/2.3));
    const orbit = Math.PI * 2 * t / 24;
    const turn = .23*Math.sin(orbit*2) + .1*mouse;
    const elevation = .31 + .096*Math.sin(orbit*3) + .28*build;
    const c = Math.cos(elevation), s = Math.sin(elevation);
    const cy = Math.cos(turn), sy = Math.sin(turn);
    gl.uniformMatrix3fv(camera,false,[
      cy, sy*s, -sy*c, 0, c, s, sy, -cy*s, cy*c
    ]);
    const distance = 3.86 + 3.28*build + .28*Math.sin(orbit*2+.6) + (portrait ? 2.74 : 0);
    gl.uniform3f(lens,2.38/aspect,2.38,distance);
    gl.uniform2f(center, portrait ? 0 : .369, portrait ? -.174 : .07);
    gl.uniform1f(target, 1.545 - .86*build);
    gl.uniform1f(time,t);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    total=0;
    if (build > .005) {
      stack(-1.64,-1.62,.89,6*build,-.63,.65);
      stack(1.86,-1.05,.81,10*build,.43,.75);
      stack(.17,-2.16,.85,9*build,.14,.67);
      stack(1.45,1.1,.64,4*build,.16,.8);
      stack(-1.49,.95,.6,3*build,-.23,.7);
      stack(0,0,1,7*build,.01,1);
    }
    const spin = -.22 + .34*Math.sin(2*orbit+.2) + .28*mouse;
    const tilt = .63 + .23*Math.sin(orbit*3+.4);
    const lift = .1*Math.sin(4*orbit) + .21;
    const y = 1.337 + .205*build + lift*(1-build);
    token(0,y,0,1,spin,tilt*(1-build),.21*Math.cos(orbit*2)*(1-build),1.04);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,tokens,0,total*8);
    gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,total);
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    const density = Math.min(devicePixelRatio, 1720/clientWidth, 1200/clientHeight, 2);
    canvas.width = Math.round(clientWidth * density);
    canvas.height = Math.round(clientHeight * density);
    aspect = canvas.width / canvas.height;
    portrait = aspect < 1;
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  resize();
  return { draw, resize };
}
