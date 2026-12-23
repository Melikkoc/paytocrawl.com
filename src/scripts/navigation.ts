export function setupNavigation() {
  const header = document.querySelector<HTMLElement>('[data-header]')!;
  const mobile = header.querySelector<HTMLDetailsElement>('.mobile-toggle')!;
  const navigation = header.querySelector('nav')!;
  const groups = Array.from(navigation.querySelectorAll<HTMLDetailsElement>('details'));
  const desktop = matchMedia('(min-width: 1024px)');
  const darkPanels = document.querySelectorAll<HTMLElement>('[data-dark]');
  let delay: number | undefined;
  let hoverOpened: HTMLDetailsElement | undefined;

  function closeGroups(except?: HTMLDetailsElement) {
    clearTimeout(delay);
    for (const group of groups) if (group !== except) group.open = false;
    hoverOpened = undefined;
  }

  function closeAll() {
    closeGroups();
    mobile.open = false;
  }

  for (const group of groups) {
    const trigger = group.querySelector('summary')!;
    group.addEventListener('pointerenter', event => {
      if (!desktop.matches || event.pointerType !== 'mouse') return;
      clearTimeout(delay);
      if (group.open) return;
      delay = window.setTimeout(() => {
        closeGroups(group);
        group.open = true;
        hoverOpened = group;
      }, 65);
    });
    group.addEventListener('pointerleave', event => {
      if (!desktop.matches || event.pointerType !== 'mouse') return;
      clearTimeout(delay);
      delay = window.setTimeout(() => closeGroups(), 130);
    });
    trigger.addEventListener('click', event => {
      if (event.detail && hoverOpened === group) event.preventDefault();
      closeGroups(group);
    });
    trigger.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      closeGroups(group);
      group.open = true;
      group.querySelector('a')?.focus();
    });
  }

  navigation.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a')) closeAll();
  });
  document.addEventListener('pointerdown', event => {
    if (event.target instanceof Node && !header.contains(event.target)) closeAll();
  });
  document.addEventListener('focusin', event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!header.contains(target)) closeAll();
    else if (!target.closest('.nav-group') && !mobile.open) closeGroups();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const active = groups.find(group => group.open);
    if (active) {
      closeGroups();
      active.querySelector('summary')?.focus();
    } else if (mobile.open) {
      closeAll();
      mobile.querySelector('summary')?.focus();
    }
  });
  mobile.addEventListener('toggle', () => {
    if (!mobile.open) closeGroups();
  });
  desktop.addEventListener('change', closeAll);

  // Observe a narrow strip through the header instead of measuring every
  // dark section on every scroll event.
  let tone: IntersectionObserver | undefined;
  function observeTone() {
    tone?.disconnect();
    const active = new Set<Element>();
    tone = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.add(entry.target);
        else active.delete(entry.target);
      }
      header.classList.toggle('inverse', active.size > 0);
    }, { rootMargin: '-47px 0px -' + Math.max(0, innerHeight - 49) + 'px 0px' });
    darkPanels.forEach(panel => tone!.observe(panel));
  }
  function floatHeader() { header.classList.toggle('floating', scrollY > 24) }
  window.addEventListener('scroll', floatHeader, { passive: true });
  window.addEventListener('pageshow', floatHeader);
  window.addEventListener('resize', observeTone);
  observeTone();
}
