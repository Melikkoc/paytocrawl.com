import { agents, compact, plot, rankings, sessions, sites, totals } from '../data/analytics';
import { motionAllowed, onStage } from './motion';

function revealCharts(overview: HTMLElement) {
  // The panel heading can enter the viewport well before its charts.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < .5) continue;
      entry.target.setAttribute('data-chart', 'visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .5 });
  overview.querySelectorAll('.trend-plot, .meter').forEach(chart => {
    chart.setAttribute('data-chart', 'waiting');
    observer.observe(chart);
  });
}

function setupTrend(row: HTMLElement, agent: typeof agents[number]) {
  const chart = row.querySelector<HTMLElement>('.trend-plot')!;
  const spark = chart.querySelector('svg')!;
  const [fill, line] = spark.querySelectorAll('path');
  const range = chart.querySelector('input')!;
  const label = chart.querySelector<HTMLElement>('.trend-point span')!;
  let samples = agent.samples[0];
  let series = plot(samples);

  function highlight() {
    const index = range.valueAsNumber;
    const point = series.points[index];
    chart.style.setProperty('--point-x', point.x / 2 + '%');
    chart.style.setProperty('--point-y', point.y / 64 * 100 + '%');
    const days = samples.length === 7 ? 'Day ' + (index + 1) : 'Days ' + (index*5 + 1) + '–' + (index+1)*5;
    label.textContent = days + ' · ' + samples[index] + 'K';
    range.setAttribute('aria-valuetext', days + ', ' + (samples[index] * 1000).toLocaleString('en-US') + ' reads');
  }
  range.addEventListener('input', highlight);
  range.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    range.valueAsNumber = Math.round(e.offsetX / range.clientWidth * (samples.length - 1));
    highlight();
  });
  highlight();

  return (period: number) => {
    samples = agent.samples[period];
    series = plot(samples);
    range.max = String(samples.length - 1);
    range.setAttribute('aria-label', agent.title + (period ? ' reads by five-day period' : ' reads by day'));
    line.setAttribute('d', series.d);
    fill.setAttribute('d', series.d + 'V64H0Z');
    highlight();
    if (motionAllowed()) spark.getAnimations().forEach(animation => {
      animation.currentTime = 0;
      animation.play();
    });
  };
}

function setupPeriods() {
  const overview = document.querySelector<HTMLElement>('[data-analytics]')!;
  revealCharts(overview);
  const buttons = overview.querySelectorAll<HTMLButtonElement>('.periods button');
  const rows = overview.querySelectorAll<HTMLElement>('[data-agent-row]');
  const popular = overview.querySelectorAll<HTMLElement>('.rank-row');
  const markets = overview.querySelectorAll<HTMLElement>('[data-market]');
  const charts = Array.from(rows, (row,i) => setupTrend(row,agents[i]));

  buttons.forEach((button, period) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      buttons.forEach((btn,idx) => btn.setAttribute('aria-pressed', String(idx === period)));
      rows.forEach((row,i) => {
        row.querySelector('[data-reads]')!.textContent = compact.format(agents[i].reads[period]);
        row.querySelector('[data-refs]')!.textContent = agents[i].referrals[period].toLocaleString('en-US');
        charts[i](period);
      });
      markets.forEach(market => {
        const site = sites[Number(market.dataset.market)];
        market.querySelector('[data-market-reads]')!.textContent = compact.format(site.reads[period]);
        market.querySelector('[data-market-refs]')!.textContent = site.referrals[period].toLocaleString('en-US');
      });
      popular.forEach((row, i) => {
        const reads = rankings[i].reads[period];
        row.querySelector('span')!.textContent = compact.format(reads);
        row.querySelector('i')!.style.width = reads / rankings[0].reads[period] * 100 + '%';
      });
      const { reads, referrals, ratio } = totals(period);
      overview.querySelector('[data-total-reads]')!.textContent = compact.format(reads);
      overview.querySelector('[data-total-refs]')!.textContent = compact.format(referrals);
      overview.querySelector('.ratio-value')!.textContent = ratio + ':1';
    });
  });
}

function setupLogs() {
  const log = document.querySelector<HTMLElement>('[data-requests]')!;
  let selected = 1, manual = false;
  function showNext() {
    selected = (selected + 1) % sessions.length;
    const [status, description, site, path] = sessions[selected];
    log.classList.toggle('valid', status === '200');
    log.querySelector('[data-status]')!.textContent = status;
    log.querySelector('[data-status-text]')!.textContent = description;
    log.querySelector('[data-target]')!.textContent = site;
    log.querySelector('[data-page]')!.textContent = path;
    log.querySelectorAll('i').forEach((item, index) => item.classList.toggle('current', selected === index));
    if (motionAllowed()) {
      log.querySelector('.request-head')!.animate([
        { opacity: .4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 360, easing: 'ease-out' });
    }
  }
  onStage(log, () => {
    const timer = setInterval(() => {
      if (!manual && !log.matches(':hover, :focus-within')) showNext();
    }, 3300);
    return () => clearInterval(timer);
  });
  log.querySelector('button')!.addEventListener('click', () => {
    manual = true;
    showNext();
  });
}

function setupBenchmark() {
  const panel = document.querySelector<HTMLElement>('[data-replay]')!;
  const button = panel.querySelector('button')!;
  const status = panel.querySelector('[data-replay-state]')!;
  let timer: number | undefined;
  function play() {
    clearTimeout(timer);
    panel.classList.remove('playing');
    void panel.offsetWidth;
    panel.classList.add('playing');
    status.textContent = 'Checking local inventory…';
    timer = window.setTimeout(() => {
      panel.classList.remove('playing');
      status.textContent = 'Replay complete. Eight available in Portland.';
    }, motionAllowed() ? 2020 : 0);
  }
  button.addEventListener('click', play);
  onStage(panel, () => {
    play();
    return () => {
      clearTimeout(timer);
      status.textContent = '';
      panel.classList.remove('playing');
    };
  });
}

export function setupAssistant() {
  const demo = document.querySelector<HTMLElement>('[data-ask]')!;
  const buttons = [...demo.querySelectorAll<HTMLButtonElement>('.ask-options button')];
  const conversations = [...demo.querySelectorAll<HTMLElement>('.conversation')];
  const title = demo.querySelector('[data-client]')!;
  let manual = false, current = 0;
  function show(index: number) {
    current = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    conversations.forEach((conversation, i) => { conversation.hidden = index !== i });
    title.textContent = conversations[index].dataset.name!;
    if (motionAllowed()) {
      title.animate([{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 410 });
      const question = conversations[index].querySelector('.prompt span')!;
      question.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}], {duration: manual ? 340 : 800,easing:'steps(42, end)'});
    }
  }
  buttons.forEach((button,index) => button.addEventListener('click', () => {
    manual = true;
    show(index);
  }));
  onStage(demo, () => {
    const timer = setInterval(() => {
      if (!manual && !demo.matches(':hover, :focus-within')) show((current+1) % buttons.length);
    }, 6700);
    return () => clearInterval(timer);
  });
}

export function setupAnalytics() {
  setupPeriods();
  setupLogs();
  setupBenchmark();
  setupAssistant();
}
