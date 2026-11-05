(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ticker = document.querySelector('.capabilities');
  const tickerPause = document.querySelector('[data-ticker-pause]');
  if (ticker && tickerPause) {
    let tickerStopped = reduce.matches;
    const syncTicker = () => {
      ticker.classList.toggle('is-paused', tickerStopped);
      tickerPause.setAttribute('aria-pressed', String(tickerStopped));
      tickerPause.setAttribute('aria-label', tickerStopped ? 'Retomar faixa de áreas de atuação' : 'Pausar faixa de áreas de atuação');
      tickerPause.querySelector('span').textContent = tickerStopped ? '▶' : 'Ⅱ';
    };
    tickerPause.addEventListener('click', () => { tickerStopped = !tickerStopped; syncTicker(); });
    reduce.addEventListener('change', event => { if (event.matches) tickerStopped = true; syncTicker(); });
    syncTicker();
  }
})();
