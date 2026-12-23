import { onStage } from './motion';

export function setupCoverage() {
  const coverage = document.querySelector<HTMLElement>('[data-coverage]')!;
  const buttons = [...coverage.querySelectorAll('button')];
  const quotes = [...coverage.querySelectorAll('blockquote')];
  let selected = 0, manual = false;
  function show(index: number) {
    selected = index;
    buttons.forEach((item, i) => item.setAttribute('aria-pressed',String(i===index)));
    quotes.forEach((quote,i) => { quote.hidden = i!==index });
  }
  buttons.forEach((button,index) => button.addEventListener('click', () => {
    manual = true;
    show(index);
  }));
  onStage(coverage, () => {
    const timer = setInterval(() => {
      if (!manual && !coverage.matches(':hover, :focus-within')) show((selected+1)%quotes.length);
    }, 7500);
    return () => clearInterval(timer);
  });
}
