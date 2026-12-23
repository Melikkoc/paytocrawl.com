export function setupNavigation() {
  // Preview the portal on the same local server, including browsers without *.localhost DNS.
  if (['localhost','127.0.0.1'].includes(location.hostname)) {
    for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="https://docs.paytocrawl.com/"]')) {
      link.href = link.pathname + link.search + link.hash;
    }
  }
  const header = document.querySelector<HTMLElement>('[data-header]')!;
  const mobile = header.querySelector<HTMLDetailsElement>('.mobile-toggle')!;
  const panel = header.querySelector<HTMLElement>('.nav-panel')!;
  const navigation = header.querySelector('nav')!;
  const groups = Array.from(navigation.querySelectorAll<HTMLDetailsElement>('details'));
  const desktop = matchMedia('(min-width: 1024px)');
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

  // Follow the changing heights when one section shrinks above the next one.
  const menuResize = new ResizeObserver(() => {
    if (!mobile.open) return;
    const active = groups.find(group => group.open);
    if (!active) return;
    const bounds = navigation.getBoundingClientRect();
    const section = active.getBoundingClientRect();
    const firstLink = active.querySelector('a')!.getBoundingClientRect();
    const bottom = Math.min(section.bottom, firstLink.bottom + 8);
    const shift = Math.min(section.top - bounds.top, Math.max(0, bottom - bounds.bottom));
    if (shift) navigation.scrollTop += shift;
  });

  for (const group of groups) {
    menuResize.observe(group);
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

  header.addEventListener('click', event => {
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
    const expanded = mobile.open && !desktop.matches;
    panel.inert = !expanded && !desktop.matches;
    document.querySelectorAll<HTMLElement>('body > :is(.skip, main, footer)').forEach(element => { element.inert = expanded; });
    if (expanded) {
      navigation.scrollTop = 0;
      mobile.querySelector('summary')?.focus({ preventScroll: true });
    } else closeGroups();
  });
  desktop.addEventListener('change', () => {
    closeAll();
    panel.inert = !desktop.matches;
  });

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
    document.querySelectorAll('[data-dark]').forEach(panel => tone!.observe(panel));
  }
  let alignedScroll: number | undefined;
  document.addEventListener('productchange', () => {
    alignedScroll = scrollY;
    observeTone();
  });
  function floatHeader() {
    if (scrollY === alignedScroll) return;
    alignedScroll = undefined;
    header.classList.toggle('floating', scrollY > 24);
  }
  window.addEventListener('scroll', floatHeader, { passive: true });
  window.addEventListener('pageshow', floatHeader);
  window.addEventListener('resize', observeTone);
  observeTone();
}
