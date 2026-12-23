import { setupAnalytics } from './analytics';
import { setupEstimate } from './compliance';
import { setupGallery } from './gallery';
import { setupGlass } from './glass';

function setupProduct(main: HTMLElement) {
  const glass = main.querySelector<HTMLElement>('[data-tilt]');
  if (glass) setupGlass(glass);
  if (main.querySelector('[data-analytics]')) setupAnalytics();
  if (main.querySelector('[data-estimate]')) setupEstimate();
}

// The product pages share styles, header and footer. Only their main content
// and page metadata change. Keep the live workspace, including its inputs.
function productPage(doc: Document) {
  const main = doc.querySelector<HTMLElement>('main')!;
  const demo = main.querySelector<HTMLElement>('[data-workspace]')!;
  const slot = demo.parentElement!;
  const tool = demo.dataset.workspace!;
  const metadata = [...doc.head.querySelectorAll(
    'title, link[rel=canonical], meta[name=description], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]'
  )];
  if (doc !== document) {
    demo.remove();
    main.querySelectorAll('script').forEach(script=>script.remove());
  }
  return { main, slot, tool, metadata, initialized: doc === document };
}

export function setupProductNavigation(workspace: HTMLElement) {
  let current = productPage(document);
  setupProduct(current.main);
  const pages = new Map([[location.pathname,current]]);
  let pending: AbortController | undefined;

  function show(next: typeof current) {
    const top = workspace.getBoundingClientRect().top;
    const focus = document.activeElement;
    current.metadata.forEach(node=>node.remove());
    document.head.append(...next.metadata);
    next.main.classList.add('product-switched');
    next.slot.append(workspace);
    current.main.replaceWith(next.main);
    current = next;
    if (!next.initialized) {
      setupProduct(next.main);
      next.main.querySelectorAll<HTMLElement>('[data-gallery]').forEach(setupGallery);
      next.initialized = true;
    }

    // Compensate for different amounts of content above the demo before paint.
    // If the new intro is shorter than the visible gap, retain that gap at the top.
    next.slot.style.removeProperty('padding-top');
    workspace.style.removeProperty('top');
    const delta = workspace.getBoundingClientRect().top - top;
    if (scrollY + delta < 0) {
      const padding = parseFloat(getComputedStyle(next.slot).paddingTop);
      next.slot.style.paddingTop = (padding - scrollY - delta) + 'px';
    } else {
      // WebKit truncates fractional scroll offsets. Keep the remainder in layout
      // so repeatedly switching tools cannot move the frame by a pixel per click.
      workspace.style.top = (Math.round(delta) - delta) + 'px';
    }
    window.scrollBy({top:Math.round(delta),behavior:'instant'});
    document.dispatchEvent(new CustomEvent('productchange',{detail:next.tool}));
    if (focus instanceof HTMLElement && workspace.contains(focus)) focus.focus({preventScroll:true});
  }

  async function visit(url: URL, push: boolean) {
    pending?.abort();
    if (pages.get(url.pathname) === current) return;
    const request = pending = new AbortController();
    try {
      let next = pages.get(url.pathname);
      if (!next) {
        const response = await fetch(url,{signal:request.signal});
        if (!response.ok || response.redirected) throw new Error('Product page unavailable');
        const html = await response.text();
        if (request.signal.aborted) return;
        next = productPage(new DOMParser().parseFromString(html,'text/html'));
        pages.set(url.pathname,next);
      }
      if (push) {
        // Back/forward must not run a second scroll to the preview fragment.
        history.scrollRestoration = 'manual';
        history.pushState(null,'',url);
      }
      show(next);
    } catch (error) {
      if (request.signal.aborted) return;
      console.warn('Using normal product navigation',error);
      location.assign(url.href);
    }
  }

  for (const link of workspace.querySelectorAll<HTMLAnchorElement>('[data-tool]')) {
    link.addEventListener('click',event=>{
      if (event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      void visit(new URL(link.href),true);
    });
  }
  window.addEventListener('popstate',()=>void visit(new URL(location.href),false));
}
