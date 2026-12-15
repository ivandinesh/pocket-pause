(() => {
  const page = document.getElementById('dotBrigadePage');
  const card = document.getElementById('dotBrigadeCard');
  const arena = page.querySelector('.brigade-arena');
  const retryLoad = page.querySelector('[data-brigade-load]');
  let mounted = false;
  let pending;

  function open() {
    showPage('dotBrigade');
    arena.focus({preventScroll: true});
    if (mounted || pending) return;
    page.querySelector('.brigade-overlay h2').textContent = 'Getting the field ready';
    page.querySelector('.brigade-overlay p').textContent = '';
    retryLoad.hidden = true;

    const loaded = globalThis.DOPopTelemetry?.load?.('dotBrigade');
    pending = import('__DOT_BRIGADE_MODULE__').then(({mountDotBrigade}) => {
      mountDotBrigade(page, {enabled: () => sound, toggle: () => $('soundButton').click(), beep});
      mounted = true;
      loaded?.('ready');
    }).catch(() => {
      loaded?.('failed');
      page.querySelector('.brigade-overlay h2').textContent = 'Could not open Dot Brigade';
      page.querySelector('.brigade-overlay p').textContent = 'Try opening the field again when connected.';
      retryLoad.hidden = false;
    }).finally(() => {
      pending = null;
    });
  }

  card.addEventListener('click', open);
  retryLoad.addEventListener('click', open);
  page.querySelector('.back-button').addEventListener('click', () => {
    showPage('home');
    card.focus({preventScroll: true});
  });
})();
