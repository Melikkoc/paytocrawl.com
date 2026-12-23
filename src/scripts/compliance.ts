import { asMoney, estimate } from '../data/estimate';
import { motionAllowed, onStage } from './motion';

export function setupEstimate() {
  const panel = document.querySelector<HTMLElement>('[data-estimate]')!;
  const reads = panel.querySelector<HTMLInputElement>('[name=reads]')!;
  const rate = panel.querySelector<HTMLInputElement>('[name=rateCents]')!;
  const output = panel.querySelector<HTMLOutputElement>('output')!;
  let controller: AbortController | undefined;
  let timeout: number | undefined;

  function render() {
    const quote = estimate(reads.valueAsNumber, rate.valueAsNumber);
    const count = quote.reads.toLocaleString('en-US');
    const label = asMoney(quote.rateCents);
    panel.querySelector('[data-usage]')!.textContent = count;
    panel.querySelector('[data-rate]')!.textContent = label;
    output.value = asMoney(quote.grossCents);
    reads.setAttribute('aria-valuetext', count + ' licensed reads');
    rate.setAttribute('aria-valuetext', label + ' per thousand reads');
    for (const range of [reads, rate]) {
      const percent = (range.valueAsNumber - Number(range.min)) * 100 / (Number(range.max) - Number(range.min));
      range.style.setProperty('--value', percent + '%');
    }
  }

  // Local preview stays responsive while dragging. Only settle the final quote on the server.
  async function getQuote() {
    const params = new URLSearchParams({ reads: reads.value, rateCents: rate.value });
    const request = new AbortController();
    controller = request;
    try {
      const response = await fetch('/api/estimate.json?' + params, { signal: request.signal });
      if (!response.ok) return;
      const result = await response.json() as ReturnType<typeof estimate>;
      if (!request.signal.aborted && Number.isSafeInteger(result.grossCents)) {
        output.value = asMoney(result.grossCents);
        if (motionAllowed()) {
          output.animate([{ transform: 'scale(1.055)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
        }
      }
    } catch {
      // The exact same calculation is available offline.
    }
  }
  panel.addEventListener('input', () => {
    controller?.abort();
    clearTimeout(timeout);
    render();
    timeout = window.setTimeout(getQuote, 220);
  });
  render();
}

function setupFilters() {
  const panel = document.querySelector<HTMLElement>('[data-filters]')!;
  const buttons = [...panel.querySelectorAll('button')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
      const count = buttons.filter(item => item.getAttribute('aria-pressed') === 'true').length;
      panel.querySelector('[data-filter-count]')!.textContent = count === 0 ? 'Full page' : count + (count === 1 ? ' filter active' : ' filters active');
    });
  }
}

function setupAudit() {
  const panel = document.querySelector<HTMLElement>('[data-audit]')!;
  const button = panel.querySelector('button')!;
  const message = panel.querySelector<HTMLElement>('[aria-live]')!;
  let timer: number | undefined;
  function reset() {
    clearTimeout(timer);
    panel.classList.remove('scanning');
    message.textContent = 'No paid text exposed';
    button.disabled = false;
  }
  function scan() {
    panel.classList.add('scanning');
    message.textContent = 'Comparing responses…';
    button.disabled = true;
    timer = window.setTimeout(reset, motionAllowed() ? 2000 : 400);
  }
  button.addEventListener('click', scan);
  onStage(panel, () => {
    scan();
    return reset;
  });
}

export function setupCompliance() {
  setupFilters();
  setupEstimate();
  setupAudit();
}
