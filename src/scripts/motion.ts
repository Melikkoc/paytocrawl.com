const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const motionAllowed = () => !reduced.matches && !document.documentElement.hasAttribute('data-paused');

export function setupMotion() {
  const view = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('in-view', entry.isIntersecting);
      if (entry.isIntersecting) entry.target.classList.add('entered');
    }
  }, { rootMargin: '0px 0px 40px' });
  function observePage() {
    document.querySelectorAll('[data-animate], [data-reveal]').forEach(node => view.observe(node));
    labelControls();
  }
  function labelControls() {
    const label = motionAllowed() ? 'Pause site animations' : 'Resume site animations';
    document.querySelectorAll<HTMLButtonElement>('[data-motion]').forEach(button => {
      button.setAttribute('aria-label', label);
      button.title = label;
    });
  }
  function updateMotion() {
    labelControls();
    document.dispatchEvent(new Event('motionchange'));
  }
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element && event.target.closest('[data-motion]'))) return;
    document.documentElement.toggleAttribute('data-paused');
    updateMotion();
  });
  document.addEventListener('productchange', observePage);
  reduced.addEventListener('change', updateMotion);
  observePage();
}

// Each demo owns its playback. No timers run in background tabs or off screen.
export function onStage(element: Element, start: () => (() => void), allowed = motionAllowed) {
  let visible = false;
  let stop: (() => void) | undefined;
  function refresh() {
    if (visible && allowed() && !document.hidden) {
      stop ??= start();
    } else {
      stop?.();
      stop = undefined;
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }, { threshold: .12 }).observe(element);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('motionchange', refresh);
  return refresh;
}
