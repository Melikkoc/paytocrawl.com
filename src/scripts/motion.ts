const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const motionAllowed = () => !reduced.matches && !document.documentElement.hasAttribute('data-paused');

export function setupMotion() {
  const view = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('in-view', entry.isIntersecting);
      if (entry.isIntersecting) entry.target.classList.add('entered');
    }
  }, { rootMargin: '0px 0px 40px' });
  document.querySelectorAll('[data-animate], [data-reveal]').forEach(node => view.observe(node));

  const controls = document.querySelectorAll<HTMLButtonElement>('[data-motion]');
  function updateMotion() {
    const label = motionAllowed() ? 'Pause site animations' : 'Resume site animations';
    controls.forEach(button => {
      button.setAttribute('aria-label', label);
      button.title = label;
    });
    document.dispatchEvent(new Event('motionchange'));
  }
  for (const button of controls) {
    button.addEventListener('click', () => {
      document.documentElement.toggleAttribute('data-paused');
      updateMotion();
    });
  }
  reduced.addEventListener('change', updateMotion);
}

// Each demo owns its playback. No timers run in background tabs or off screen.
export function onStage(element: Element, start: () => (() => void)) {
  let visible = false;
  let stop: (() => void) | undefined;
  function refresh() {
    if (visible && motionAllowed() && !document.hidden) {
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
}
