import { motionAllowed } from '../motion';
import type { createRenderer } from './renderer';

export function setupFilm() {
  const report = document.querySelector<HTMLElement>('[data-report]')!;
  const film = report.querySelector<HTMLElement>('.film')!;
  const canvas = film.querySelector('canvas')!;
  const chapters = [...film.querySelectorAll<HTMLElement>('.film-copy div')];
  const numbers = [...report.querySelectorAll<HTMLButtonElement>('.stats button')];
  const playback = film.querySelector<HTMLButtonElement>('.playback')!;
  const sound = film.querySelector<HTMLButtonElement>('.sound-toggle')!;
  const progress = film.querySelector<HTMLElement>('.film-progress i')!;
  type Renderer = ReturnType<typeof createRenderer>;
  let renderer: Renderer = null;
  let time = .35, last = 0, chapter = 0, pointer = 0, mouse = 0;
  let running = motionAllowed(), visible = false, frame = 0;
  let audio: AudioContext | undefined, unmuted = false;

  function note(index: number) {
    if (!unmuted || !audio || !visible || document.hidden) return;
    const tones = [196,246.94,293.66,392];
    const now = audio.currentTime;
    for (const [i, factor] of [1,1.5,2].entries()) {
      const start = now + .078*i;
      const sine = audio.createOscillator();
      const gain = audio.createGain();
      sine.frequency.value = tones[index] * factor;
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(.043/(i+1),start+.022);
      gain.gain.exponentialRampToValueAtTime(.0001,start+1.25);
      sine.connect(gain).connect(audio.destination);
      sine.start(start);
      sine.stop(start+1.3);
    }
  }

  function paint() {
    const current = Math.floor(time/6);
    if (chapter !== current) {
      chapter = current;
      chapters.forEach((element,i) => { element.hidden = i !== current });
      numbers.forEach((button,i) => button.setAttribute('aria-pressed',String(i===current)));
      note(current);
    }
    mouse += (pointer-mouse)*.08;
    renderer?.draw(time, mouse);
    progress.style.transform = 'scaleX(' + time/24 + ')';
  }

  function tick(now: number) {
    if (now-last >= 1000/30-1) {
      time = (time + Math.min(now-last,95)/1000)%24;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    playback.classList.toggle('running',running);
    playback.setAttribute('aria-label', running ? 'Pause animation' : 'Play animation');
    if (!visible || document.hidden) return;
    last = performance.now();
    paint();
    if (running) frame = requestAnimationFrame(tick);
  }

  async function load() {
    try {
      const { createRenderer } = await import('./renderer');
      renderer = createRenderer(canvas);
      if (renderer) {
        renderer.draw(time,mouse);
        film.classList.add('rendered');
      }
    } catch {
      film.classList.remove('rendered');
    }
  }

  const preload = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    preload.disconnect();
    void load();
  }, { rootMargin: '350px' });
  preload.observe(film);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: .12 }).observe(film);
  new ResizeObserver(() => {
    renderer?.resize();
    paint();
  }).observe(film);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    renderer = null;
    film.classList.remove('rendered');
  });
  canvas.addEventListener('webglcontextrestored', load);
  film.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const box = film.getBoundingClientRect();
    pointer = (event.clientX - box.left) / box.width * 2 - 1;
  }, { passive: true });
  film.addEventListener('pointerleave', () => { pointer = 0 });

  numbers.forEach((button,i) => button.addEventListener('click', () => {
    time = i*6 + 1.55;
    paint();
  }));
  playback.addEventListener('click', () => { running = !running; sync() });
  if (!window.AudioContext) sound.hidden = true;
  sound.addEventListener('click', async () => {
    audio ??= new AudioContext();
    unmuted = !unmuted;
    if (unmuted) await audio.resume();
    else await audio.suspend();
    sound.setAttribute('aria-pressed',String(unmuted));
    sound.querySelector('span')!.textContent = unmuted ? 'Sound on' : 'Sound off';
    if (unmuted) note(chapter);
  });
  document.addEventListener('motionchange', () => { running = motionAllowed(); sync() });
  document.addEventListener('visibilitychange',sync);
}
