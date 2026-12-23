import { motionAllowed, onStage } from './motion';
import { initialStep, sessionDuration, sessionStart, sessionSteps, sessionTime } from '../data/agent-session';

const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));

export function setupGallery(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>('.gallery-stage')!;
  const rail = stage.querySelector<HTMLElement>('.gallery-window')!;
  const track = stage.querySelector<HTMLElement>('.gallery-track')!;
  const cards = [...track.querySelectorAll<HTMLElement>(':scope > article')];
  const progress = section.querySelector<HTMLElement>('.gallery-progress')!;
  const desktop = matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
  let pinned = false, offset = 0, distance = 0, width = 0, x = 0, queued = false;
  let position: 'before' | 'active' | 'after' = 'before';
  let destination: number | undefined;
  let stops: number[] = [];

  function releaseTarget() {
    destination = undefined;
  }

  function sync() {
    queued = false;
    if (!section.isConnected) return;
    const before = x;
    const y = Math.round(offset - section.getBoundingClientRect().top);
    const tolerance = pinned ? 1 : 64;
    position = y < -tolerance ? 'before' : y > (pinned ? distance : 0) + tolerance ? 'after' : 'active';
    x = clamp(pinned ? y : rail.scrollLeft, distance);
    if (destination !== undefined && Math.abs(destination - x) <= 2) releaseTarget();
    if (pinned && before !== x) track.style.setProperty('--x', -Math.round(x) + 'px');
    if (before === x && progress.style.getPropertyValue('--progress')) return;
    progress.style.setProperty('--progress', String(x >= distance - 1 ? 1 : (x + width) / (distance + width)));
  }

  function measure() {
    if (!section.isConnected) return;
    // The pinned progress bar replaces a native scrollbar of platform-dependent height.
    const heading = rail.getBoundingClientRect().top - stage.getBoundingClientRect().top;
    const pinnedHeight = heading + track.offsetHeight + parseFloat(getComputedStyle(progress).paddingTop) + 2;
    const room = window.innerHeight - (desktop.matches ? pinnedHeight : stage.offsetHeight);
    const newOffset = Math.round(Math.max(93, (room + 72) / 2));
    const newDistance = Math.max(0, track.scrollWidth - rail.clientWidth);
    const canPin = desktop.matches && motionAllowed() && room >= 100 && newDistance > 0;
    if (width === rail.clientWidth && distance === newDistance && offset === newOffset && pinned === canPin) return;
    releaseTarget();
    const oldTravel = pinned ? distance : 0;
    const atEnd = distance > 0 && x >= distance - 2;
    const index = stops.findLastIndex(stop => stop <= x + 1);
    const fraction = index >= 0 && index < stops.length - 1
      ? (x - stops[index]) / (stops[index + 1] - stops[index]) : 0;
    offset = newOffset;
    width = rail.clientWidth;
    distance = newDistance;
    const wasPinned = pinned;
    pinned = canPin;
    stops = [...new Set(cards.map(card => clamp(card.offsetLeft - cards[0].offsetLeft, distance)))];
    if (stops.at(-1) !== distance) stops.push(distance);
    const start = stops[index] ?? distance;
    const target = atEnd ? distance : start + fraction * ((stops[index + 1] ?? distance) - start);
    section.classList.toggle('pinned', pinned);
    section.style.setProperty('--travel', (pinned ? distance : 0) + 'px');
    section.style.setProperty('--offset', offset + 'px');
    if (wasPinned !== pinned) {
      track.style.setProperty('--x', pinned ? -Math.round(x) + 'px' : '0px');
      if (pinned) rail.addEventListener('wheel', horizontalWheel, { passive: false });
      else rail.removeEventListener('wheel', horizontalWheel);
    }
    // Keep the same card when the layout or the visitor's motion setting changes.
    // Below the gallery, compensate only for the change in vertical scroll distance.
    if (position === 'active' && (wasPinned || pinned)) {
      const shift = section.getBoundingClientRect().top - offset + (pinned ? target : 0);
      window.scrollBy({ top: shift, behavior: 'instant' });
    } else if (position === 'after' && wasPinned !== pinned) {
      window.scrollBy({ top: (pinned ? distance : 0) - oldTravel, behavior: 'instant' });
    }
    if (wasPinned !== pinned) rail.scrollLeft = pinned ? 0 : target;
    progress.style.removeProperty('--progress');
    sync();
  }

  // A sideways trackpad gesture can move the pinned rail, too. Vertical scrolling
  // and zoom gestures always stay under the browser's control.
  function horizontalWheel(event: WheelEvent) {
    if (!event.cancelable || event.ctrlKey || event.metaKey || position !== 'active') return;
    const dx = event.deltaX || (event.shiftKey ? event.deltaY : 0);
    if (!dx || Math.abs(dx) < Math.abs(event.deltaY)) return;
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? width : 1;
    const current = offset - section.getBoundingClientRect().top;
    const target = clamp(current + dx * unit, distance);
    if (Math.abs(target - current) < .5) return;
    event.preventDefault();
    window.scrollBy({ top: target - current, behavior: 'instant' });
  }

  function requestSync() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  }

  function go(to: number, animate = true) {
    const behavior = animate && motionAllowed() ? 'smooth' : 'instant';
    destination = to;
    if (pinned) {
      window.scrollTo({ top: scrollY + section.getBoundingClientRect().top - offset + to, behavior });
    } else {
      rail.scrollTo({ left: to, behavior });
    }
  }

  function navigate(forward: boolean) {
    // Use the last destination when a key repeats during smooth scrolling.
    const from = destination ?? x;
    const target = forward ? stops.find(n => n > from + 2) : [...stops].reverse().find(n => n < from - 2);
    if (target !== undefined) go(target);
  }

  function showLinkedCard(card: HTMLElement, animate: boolean) {
    const target = clamp(card.offsetLeft - (width - card.clientWidth) / 2, distance);
    card.focus({ preventScroll: true });
    if (!pinned) {
      stage.scrollIntoView({
        block: stage.clientHeight + 130 < innerHeight ? 'center' : 'start',
        behavior: animate && motionAllowed() ? 'smooth' : 'instant',
      });
    }
    go(target, animate);
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
    const card = cards.find(item => item.id && link.hash === '#' + item.id);
    if (!card) continue;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (link.hash !== location.hash) history.pushState(null, '', link.hash);
      showLinkedCard(card, true);
    });
  }
  // Align a link to the heading with the start of the sticky section. Normal
  // anchor padding can otherwise move a wide screen partway into the first card.
  function showFragment(target: HTMLElement) {
    if (cards.includes(target)) showLinkedCard(target, false);
    else if (pinned && target === stage.querySelector('h2')) go(0, false);
    else return false;
    return true;
  }
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target) showFragment(target);
  });

  // WebKit can resolve the initial fragment before the first ResizeObserver
  // notification. Pinning changes the position of every section below the rail.
  const fragment = location.hash;
  if (fragment) {
    window.addEventListener('load', async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
      const target = document.getElementById(fragment.slice(1));
      if (!target || location.hash !== fragment) return;
      measure();
      if (showFragment(target)) return;
      const top = scrollY + target.getBoundingClientRect().top;
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      window.scrollTo({ top: top - inset, behavior: 'instant' });
    }, { once: true });
  }

  stage.addEventListener('keydown', event => {
    if (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable],[role=tablist]')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      navigate(event.key === 'ArrowRight');
    } else if (event.target === rail && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault();
      go(event.key === 'Home' ? 0 : distance);
    }
  });
  rail.addEventListener('focusin', event => {
    const target = event.target as HTMLElement;
    const card = target.closest('article');
    if (!card || target === card || !pinned) return;
    const { left, right } = card.getBoundingClientRect();
    if (left < 0 || right > window.innerWidth) go(clamp(card.offsetLeft - cards[0].offsetLeft, distance), false);
  });
  window.addEventListener('scroll', requestSync, { passive: true });
  rail.addEventListener('scroll', requestSync, { passive: true });
  window.addEventListener('wheel', releaseTarget, { passive: true });
  rail.addEventListener('pointerdown', releaseTarget, { passive: true });
  // Finishing a page scroll must not cancel an in-flight keyboard move on the rail.
  document.addEventListener('scrollend', () => { if (pinned) releaseTarget(); });
  rail.addEventListener('scrollend', () => { if (!pinned) releaseTarget(); });
  desktop.addEventListener('change', measure);
  window.addEventListener('resize', measure, { passive: true });
  document.addEventListener('motionchange', measure);
  const observer = new ResizeObserver(measure);
  observer.observe(track);
  observer.observe(stage);
  measure();
}

export function setupAgentExamples() {
  const panel = document.querySelector<HTMLElement>('[data-actions]')!;
  const switches = [...panel.querySelectorAll('button')];
  for (const button of switches) {
    button.addEventListener('click', () => {
      button.setAttribute('aria-checked', String(button.getAttribute('aria-checked') !== 'true'));
      panel.querySelector('[data-action-count]')!.textContent =
        switches.filter(item => item.getAttribute('aria-checked') === 'true').length + ' enabled';
    });
  }

  const compare = document.querySelector<HTMLElement>('[data-compare]')!;
  const cms = document.querySelector<HTMLElement>('[data-cms]')!;
  const field = cms.querySelector<HTMLTextAreaElement>('[data-answer]')!;
  const submit = cms.querySelector<HTMLButtonElement>('[data-cms-next]')!;
  const published = cms.querySelector<HTMLElement>('[data-published-answer]')!;
  const specs = compare.querySelector<HTMLElement>('[data-specs]')!;
  const faq = compare.querySelector<HTMLElement>('[data-agent-faq]')!;
  const copy = compare.querySelector<HTMLElement>('[data-agent-answer]')!;
  const announce = cms.querySelector('[data-cms-label]')!;
  function validate() {
    submit.disabled = !field.value.trim();
    cms.querySelector('[data-length]')!.textContent = field.value.length + '/' + field.maxLength;
  }
  field.addEventListener('input', validate);
  submit.addEventListener('click', () => {
    if (cms.dataset.state === 'preview') {
      // The demo only copies plain text between two local panels.
      published.textContent = copy.textContent = field.value.trim().replace(/\s+/g,' ');
      specs.hidden = true;
      faq.hidden = false;
      cms.dataset.state = 'published';
      announce.textContent = 'The FAQ is now visible in the demo Agent Site.';
    } else if (cms.dataset.state === 'published') {
      delete cms.dataset.state;
      specs.hidden = false;
      faq.hidden = true;
      published.textContent = copy.textContent = '';
      field.value = field.defaultValue;
      announce.textContent = 'Editor reset to the original draft.';
    } else {
      cms.dataset.state = 'preview';
      validate();
      announce.textContent = 'Previewing the new answer about replacing ear pads.';
    }
  });

  setupSession(document.querySelector<HTMLElement>('[data-session]')!);
}

function setupSession(session: HTMLElement) {
  const toggle = session.querySelector<HTMLButtonElement>('.session-toggle')!;
  const playhead = session.querySelector<HTMLElement>('.playhead')!;
  const clock = session.querySelector('[data-time]')!;
  const segments = [...session.querySelectorAll<HTMLElement>('.timeline > span')];
  segments.forEach((segment, i) => { segment.style.flexGrow = String(sessionSteps[i].seconds) });

  // One playback clock drives the marker, timestamp and request boundaries.
  const loopMs = 30000;
  const playback = playhead.animate(
    [{ transform: 'translateX(0%)' }, { transform: 'translateX(100%)' }],
    { duration: loopMs, iterations: Infinity, easing: 'linear' }
  );
  playback.pause();
  playback.currentTime = loopMs * sessionStart / sessionDuration;
  let active = initialStep;
  let elapsed = sessionStart;
  let playing = motionAllowed();

  function swap(selector: string, value: string, tone?: string) {
    const field = session.querySelector<HTMLElement>(selector)!;
    if (field.textContent === value) return;
    const timing = { duration: 500, easing: 'cubic-bezier(.66,0,.33,1)' };
    const replace = () => {
      field.textContent = value;
      if (tone) field.className = 'tag ' + tone;
    };
    if (!motionAllowed()) return replace();
    const exit = field.animate(
      [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-12px)' }],
      { ...timing, fill: 'forwards' }
    );
    exit.onfinish = () => {
      exit.cancel();
      replace();
      field.animate([
        { opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' },
        { opacity: 1, transform: 'none', filter: 'none' }
      ], timing);
    };
  }

  function paint() {
    const progress = playback.effect!.getComputedTiming().progress ?? 0;
    const time = Math.floor(progress * sessionDuration);
    if (elapsed === time) return;
    elapsed = time;
    clock.textContent = sessionTime(time);
    const index = sessionSteps.findLastIndex(step => step.start <= time);
    if (index === active) return;
    segments[active].classList.remove('active');
    active = index;
    segments[active].classList.add('active');
    const step = sessionSteps[active];
    swap('[data-method]', step.method);
    swap('[data-route]', step.path);
    swap('[data-code]', 'HTTP ' + step.status, step.tone);
    swap('[data-recorded]', step.recorded);
    swap('[data-last-page]', step.page);
  }

  function updateButton() {
    toggle.classList.toggle('running', playing);
    toggle.setAttribute('aria-label', playing ? 'Pause session' : 'Play session');
  }
  toggle.hidden = false;
  updateButton();
  document.addEventListener('motionchange', () => {
    playing = motionAllowed();
    updateButton();
  });

  const refresh = onStage(session, () => {
    playback.play();
    function tick() {
      paint();
      frame = requestAnimationFrame(tick);
    }
    let frame = requestAnimationFrame(tick);
    return () => {
      // Pin the marker to the displayed frame while the compositor handles pause.
      const position = playback.currentTime;
      playback.pause();
      playback.currentTime = position;
      cancelAnimationFrame(frame);
      paint();
    };
  }, () => playing);

  toggle.addEventListener('click', () => {
    playing = !playing;
    updateButton();
    refresh();
  });
}
