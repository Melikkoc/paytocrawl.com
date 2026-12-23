// A pair of flowing, folded surfaces. Only their visible columns are sampled.
// Dot opacity is quantized so each shade can be drawn in one canvas pass.
export function setupWave() {
  const canvas = document.querySelector<HTMLCanvasElement>('.data-wave')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, visible = false, frame = 0, last = 0, elapsed = 0;
  let targetX = -2, targetY = -2, pointerX = -2, pointerY = -2;
  const content = [...document.querySelectorAll<HTMLElement>('.hero-copy > *')];
  let boxes: { left: number; top: number; bottom: number }[] = [];
  const levels = 18;
  const batches = Array.from({ length: levels }, () => [] as number[]);

  function draw() {
    if (!ctx || !width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const mobile = width < 760;
    const time = elapsed / 1000;
    const scroll = Math.min(1, Math.max(0, scrollY / height));
    const span = Math.min(width * .5, 930);
    const columns = Math.ceil(span / (mobile ? 5.3 : 7.3));
    const rows = mobile ? 25 : 39;
    const drift = time * .56;
    pointerX += (targetX - pointerX) * .09;
    pointerY += (targetY - pointerY) * .09;

    for (const batch of batches) batch.length = 0;
    for (let side = 0; side < 2; side++) {
      const phase = side * 2.45 + time * .49;
      for (let i = -3; i <= columns; i++) {
        const u = (i + drift % 1) / columns;
        const x = side ? width - u * span : u * span;
        const dx = (x - pointerX) / 140;
        const near = dx * dx < 1;
        const fold = 4.9 * u + .36 * Math.sin(phase) + (side ? .58 : .03);
        const ridge = .245 * Math.sin(4.3 * u - 1.6 + .22 * Math.sin(phase)) + .77;
        const twist = Math.cos(fold);
        const edge = Math.max(0, 1 - u * 1.1);
        const fade = Math.min(1, Math.max(0, (1 - u) * 1.6));
        for (let j = 0; j < rows; j++) {
          const v = 2 * j / (rows - 1) - 1;
          const depth = Math.sin(fold + 1.65 * v);
          const roll = .26 * twist * v + .135 * Math.sin(v * 2.9 + u * 4.5 + phase * .55);
          const crest = .14 * Math.sin(3.2 * u - 1.15 * v + phase) * edge;
          const base = ridge + (roll + crest) * (1 - .5 * u) + .11 * u;
          let y = mobile ? (.885 + (base - .46) * .235) * height : base * height;
          y += scroll * (depth * 22 + 60);
          const px = x + Math.sin(v * 3.1 + 4 * u + phase) * 9;
          let influence = 0;
          if (near && !mobile) {
            const dy = (y - pointerY) / 140;
            influence = Math.max(0, 1 - dx * dx - dy * dy) ** 3;
            y += 24 * dy * influence;
          }
          if (y < 0 || y > height || px < -2 || px > width + 2) continue;
          const margin = Math.min(1, Math.max(0, (Math.abs(width / 2 - px) / width - .075) * 3.4));
          const clearance = mobile ? 1 : Math.min(1, Math.max(0, (u < .25 ? 1 : (base + .92 - 2.15 * u) * 1.65)));
          const intensity = (.55 + .3 * depth + .1 * Math.sin(fold * 2 + time)) * (1 - v * v * .55);
          const edgeX = Math.min(px, width - px);
          let mask = Math.min(1, Math.max(0, (y - 105) / 140));
          for (const box of boxes) {
            const distance = Math.max(box.left - edgeX, box.top - y, y - box.bottom);
            mask = Math.min(mask, Math.max(0, (distance - 10) / (mobile ? 34 : 80)));
          }
          const alpha = mask * ((.06 + intensity * .9) * fade * margin * clearance + influence * .66) * (mobile ? .62 : 1);
          const index = Math.min(levels - 1, Math.floor(alpha * levels));
          if (index > 0) batches[index].push(px, y);
        }
      }
    }

    for (let index = 1; index < batches.length; index++) {
      const dots = batches[index];
      const size = .64 + index / levels * 1.18;
      ctx.fillStyle = 'rgba(27,82,255,' + index / levels + ')';
      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 2) {
        ctx.moveTo(dots[i] + size, dots[i+1]);
        ctx.arc(dots[i], dots[i+1], size, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  function tick(now: number) {
    if (now - last >= 1000 / 30 - 1) {
      elapsed += Math.min(60, now - last);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    if (reduced.matches || document.documentElement.hasAttribute('data-paused')) draw();
    else frame = requestAnimationFrame(tick);
  }

  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    boxes = content.map(element => ({
      left: (width - element.offsetWidth) / 2,
      top: element.offsetTop,
      bottom: element.offsetTop + element.offsetHeight,
    }));
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !visible) return;
    targetX = event.clientX;
    targetY = event.clientY + scrollY;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { targetX = -200; targetY = -200 });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('motionchange', sync);
}
