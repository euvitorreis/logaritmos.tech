(() => {
  'use strict';
  const KEY = 'logaritmos_privacy_preferences';
  const VERSION = '1';
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  const banner = document.getElementById('privacy-banner');
  const dialog = document.getElementById('privacy-dialog');
  if (!banner || !dialog) return;
  let returnFocus = null;
  const feedback = document.getElementById('privacy-feedback');

  function readPreference() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const value = JSON.parse(raw);
      const now = Date.now();
      if (value.version !== VERSION || value.necessary !== true || value.analytics !== false || value.marketing !== false ||
          !Number.isFinite(value.savedAt) || !Number.isFinite(value.expiresAt) || value.savedAt > now ||
          value.expiresAt <= now || value.expiresAt - value.savedAt > MAX_AGE) {
        localStorage.removeItem(KEY);
        return null;
      }
      return value;
    } catch { return null; }
  }
  function savePreference() {
    const now = Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify({ version: VERSION, necessary: true, analytics: false, marketing: false, savedAt: now, expiresAt: now + MAX_AGE }));
      return true;
    } catch { return false; }
  }
  function closeDialog() {
    dialog.close();
  }
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (returnFocus && !returnFocus.closest('[hidden]')) returnFocus.focus({ preventScroll: true });
  });
  const tabs = [...document.querySelectorAll('[data-privacy-select]')];
  function selectTab(key, section = '', focus = false) {
    const selected = tabs.find(tab => tab.dataset.privacySelect === key) || tabs[0];
    tabs.forEach(tab => {
      const current = tab === selected;
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !current;
    });
    const panel = document.getElementById(selected.getAttribute('aria-controls'));
    const scroller = document.querySelector('.privacy-panels');
    scroller.scrollTop = 0;
    if (focus) selected.focus();
    if (section) {
      const target = document.getElementById(`center-${key}-${section}`);
      if (target && panel.contains(target)) target.scrollIntoView({ block: 'start' });
    }
  }
  function openDialog(event) {
    event.preventDefault();
    if (!dialog.open) returnFocus = event.currentTarget;
    feedback.textContent = '';
    const key = event.currentTarget.dataset.privacyTab || 'preferences';
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
    selectTab(key, event.currentTarget.dataset.privacySection || '');
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab.dataset.privacySelect));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectTab(tabs[next].dataset.privacySelect, '', true);
    });
  });
  function keepNecessary() {
    const saved = savePreference();
    banner.hidden = true;
    if (dialog.open) {
      if (saved) closeDialog();
      else feedback.textContent = 'Não foi possível guardar a preferência neste navegador. A navegação continua sem rastreadores de análise ou publicidade.';
    }
  }
  document.querySelectorAll('[data-privacy-open]').forEach(button => button.addEventListener('click', openDialog));
  document.querySelectorAll('[data-privacy-save]').forEach(button => button.addEventListener('click', keepNecessary));
  document.getElementById('privacy-close').addEventListener('click', closeDialog);
  document.getElementById('privacy-reset').addEventListener('click', () => {
    try {
      localStorage.removeItem(KEY);
      banner.hidden = false;
      feedback.textContent = 'Preferência removida deste navegador. O aviso será mostrado novamente.';
    } catch {
      feedback.textContent = 'O navegador bloqueou o acesso ao armazenamento. Você pode limpar os dados do site nas configurações do navegador.';
    }
  });
  banner.hidden = Boolean(readPreference());

})();
