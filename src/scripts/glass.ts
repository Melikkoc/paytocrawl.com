import { motionAllowed, onStage } from './motion';

export function setupGlass(zone: HTMLElement) {
  onStage(zone, () => {
    let frame = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      zone.style.setProperty('--tilt', ((e.clientX/innerWidth-.5)*8).toFixed(2)+'deg');
    };
    const reset = () => zone.style.setProperty('--tilt','0deg');
    const sync = () => {
      frame = 0;
      const progress = Math.max(0, Math.min(1, (innerHeight * .4 - zone.getBoundingClientRect().top) / innerHeight));
      zone.style.setProperty('--offset', progress.toFixed(3));
    };
    const scroll = () => { frame ||= requestAnimationFrame(sync) };
    sync();
    addEventListener('scroll', scroll, {passive:true});
    zone.addEventListener('pointermove',move);
    zone.addEventListener('pointerleave',reset);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll',scroll);
      zone.removeEventListener('pointermove',move);
      zone.removeEventListener('pointerleave',reset);
      if (!motionAllowed()) { reset(); zone.style.removeProperty('--offset') }
    }
  });
}
