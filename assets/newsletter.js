(() => {
  'use strict';
  const form = document.getElementById('newsletter-form');
  const status = document.getElementById('newsletter-status');
  const button = document.getElementById('newsletter-submit');
  const config = window.LOGARITMOS;
  let sending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    document.getElementById('newsletter-consent-at').value = new Date().toISOString();
    const data = new FormData(form);
    if (!data.has('_optin') || String(data.get('_gotcha') || '').trim()) return;
    const payload = {
      name: String(data.get('name') || '').trim(), email: String(data.get('email') || '').trim(),
      _optin: true, consentimento: true,
      consent_version: '2026-11-04-v0.1.09', consent_at: data.get('consent_at'),
      form_type: 'newsletter', source: 'site-logaritmos', _gotcha: '',
      _subject: '[Site Logaritmos] Solicitação de inscrição na newsletter',
      message: 'Solicitação de inscrição na newsletter da Logaritmos, com autorização para envio de conteúdos.'
    };
    sending = true;
    const unlock = window.LOGARITMOS_FORMS.lock(form);
    button.textContent = 'Enviando…';
    status.hidden = false;
    status.textContent = 'Enviando sua solicitação…';
    const result = await window.LOGARITMOS_FORMS.send(config.newsletterEndpoint, payload);
    unlock();
    sending = false;
    button.textContent = 'Quero receber';
    if (result.ok) {
      form.reset();
      status.textContent = 'Solicitação de inscrição enviada. Obrigado pelo interesse!';
      status.hidden = false;
    } else window.LOGARITMOS_FORMS.failure(form, status, result);
  });
})();
