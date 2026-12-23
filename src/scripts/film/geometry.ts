// Sweep a bevelled cross section around the vertical axis. Each pair is
// [radius, height, radial normal, vertical normal].
const profile = [
  [0,-.099,0,-1], [.94,-.099,0,-1], [.976,-.095,.38,-.92], [.994,-.082,.77,-.64],
  [1,-.068,1,0], [1,.068,1,0], [.994,.082,.77,.64], [.976,.095,.38,.92],
  [.964,.099,.1,1], [.934,.099,0,1], [.924,.096,-.47,.86], [.914,.082,-.81,.58],
  [.904,.077,-.25,.97], [.895,.076,0,1], [0,.076,0,1],
];

export function tokenMesh() {
  const segments = 144;
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const theta = i / segments * 2 * Math.PI;
    const c = Math.cos(theta), s = Math.sin(theta);
    for (const [radius,height,nx,ny] of profile) {
      vertices.push(radius*c,height,radius*s,nx*c,ny,nx*s);
    }
    if (i === segments) continue;
    for (let j = 0; j < profile.length - 1; j++) {
      const current = i * profile.length + j, next = current + profile.length;
      indices.push(current,current+1,next, next,current+1,next+1);
    }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}

// Single-channel height map for the stamp on the metal face.
export function makeStamp() {
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 768;
  const ctx = stamp.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0,0,768,768);
  ctx.translate(384,384);
  ctx.fillStyle = '#fff';
  ctx.save();
  ctx.scale(10.35,10.35);
  ctx.translate(-18,-16);
  ctx.fill(new Path2D('M2 5.2A2.2 2.2 0 0 1 4.2 3H23a10.5 10.5 0 1 1 0 21H13l4-7h6a3.5 3.5 0 0 0 0-7H2ZM2 13h13L6 29a4 4 0 0 1-3.5 2H2Z'));
  ctx.restore();
  ctx.strokeStyle = '#aad0ff';
  ctx.lineWidth = 2;
  for (const radius of [241,248,323]) {
    ctx.beginPath();
    ctx.arc(0,0,radius,0,Math.PI*2);
    ctx.stroke();
  }
  for (let i = 0; i < 160; i++) {
    ctx.rotate(Math.PI/80);
    ctx.fillRect(-1.5,326,3,i%4===0 ? 13 : 7);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 29px "Plus Jakarta Sans",sans-serif';
  for (const character of 'PAYTOCRAWL.COM  •  '.repeat(3)) {
    ctx.fillText(character,0,-285);
    ctx.rotate(2*Math.PI/57);
  }
  return stamp;
}
