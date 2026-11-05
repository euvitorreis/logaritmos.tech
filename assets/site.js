(() => {
  'use strict';
  const config = window.LOGARITMOS;
  const form = document.getElementById('contact-form');
  const subject = document.getElementById('subject');
  const career = document.getElementById('career-fields');
  const company = document.getElementById('company-field');
  const status = document.getElementById('contact-status');
  const fields = ['area', 'relationship', 'portfolio'].map(id => document.getElementById(id));

  function syncSubject() {
    const isCareer = subject.value === 'trabalhe';
    career.hidden = !isCareer;
    company.hidden = isCareer;
    document.getElementById('company').disabled = isCareer;
    fields.forEach(field => {
      field.disabled = !isCareer;
      field.required = isCareer && field.id !== 'portfolio';
    });
    document.getElementById('message').placeholder = isCareer
      ? 'Conte sobre sua experiência, disponibilidade e como gostaria de colaborar.'
      : subject.value === 'reuniao'
        ? 'Conte seu objetivo e, se quiser, sugira dias e horários para uma conversa.'
        : 'Conte um pouco sobre seu cenário e o que você busca.';
    status.hidden = true;
    document.getElementById('contact-subject-line').value = subject.value
      ? `[Site Logaritmos] ${subject.options[subject.selectedIndex].textContent}`
      : '[Site Logaritmos] Novo contato';
  }
  subject.addEventListener('change', syncSubject);
  syncSubject();

  document.querySelectorAll('[data-subject]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      subject.value = link.dataset.subject;
      syncSubject();
      // Keep the service context, typed fields and focus together during the scroll.
      if (window.location.hash !== '#contato') window.history.pushState(null, '', '#contato');
      document.getElementById('contato').scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'start'
      });
      const nextField = ['name', 'email', 'message']
        .map(id => document.getElementById(id))
        .find(field => !field.value.trim()) || document.getElementById('message');
      nextField.focus({ preventScroll: true });
    });
  });

  const messageUrl = text => `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(text)}`;
  document.querySelectorAll('[data-wa]').forEach(link => {
    const option = Array.from(subject.options).find(item => item.value === link.dataset.wa);
    if (option) link.href = messageUrl(`Olá! Vim pelo site da Logaritmos e quero saber mais sobre ${option.textContent}.`);
  });
  if (config.linkedin) {
    try {
      const url = new URL(config.linkedin);
      if (url.protocol === 'https:' && (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')) && url.pathname.startsWith('/company/')) {
        document.querySelectorAll('[data-linkedin]').forEach(link => {
          link.href = url.href;
          link.hidden = false;
        });
      }
    } catch { /* Keep unconfigured social links out of navigation. */ }
  }
  let sending = false;
  const value = (data, key) => String(data.get(key) || '').trim();
  function title() { return subject.options[subject.selectedIndex].textContent; }
  function showWhatsApp() {
    if (sending || !form.reportValidity()) return;
    const data = new FormData(form);
    const isCareer = subject.value === 'trabalhe';
    const lines = ['Olá! Vim pelo site da Logaritmos.', `Assunto: ${title()}`,
      `Nome: ${value(data, 'name')}`, `E-mail: ${value(data, 'email')}`];
    if (isCareer) {
      lines.push(`Área de atuação: ${value(data, 'area')}`, `Interesse: ${value(data, 'relationship')}`);
      if (value(data, 'portfolio')) lines.push(`LinkedIn / portfólio: ${value(data, 'portfolio')}`);
    } else if (value(data, 'company')) lines.push(`Empresa: ${value(data, 'company')}`);
    lines.push('', value(data, 'message'));
    const url = messageUrl(lines.join('\n'));
    status.replaceChildren();
    const note = document.createElement('span');
    note.textContent = 'Sua mensagem está preparada. Revise e confirme o envio no WhatsApp. Se ele não abrir, ';
    const retry = document.createElement('a');
    retry.textContent = 'clique aqui para continuar.';
    retry.className = 'text-link';
    retry.href = url;
    retry.target = '_blank';
    retry.rel = 'noopener noreferrer';
    status.append(note, retry);
    status.hidden = false;
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  document.getElementById('contact-whatsapp').addEventListener('click', showWhatsApp);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    document.getElementById('contact-subject-line').value = `[Site Logaritmos] ${title()}`;
    const data = new FormData(form);
    if (value(data, '_gotcha')) return;
    const payload = {
      name: value(data, 'name'), email: value(data, 'email'), subject: title(),
      message: value(data, 'message'), _subject: value(data, '_subject'), _gotcha: '',
      form_type: 'contato', privacy_version: '2026-11-04', source: 'site-logaritmos'
    };
    if (subject.value === 'trabalhe') {
      payload.area = value(data, 'area');
      payload.relationship = value(data, 'relationship');
      if (value(data, 'portfolio')) payload.portfolio = value(data, 'portfolio');
    } else if (value(data, 'company')) payload.company = value(data, 'company');
    sending = true;
    const unlock = window.LOGARITMOS_FORMS.lock(form);
    status.hidden = false;
    status.textContent = 'Enviando sua mensagem…';
    const result = await window.LOGARITMOS_FORMS.send(config.contactEndpoint, payload);
    unlock();
    sending = false;
    if (result.ok) {
      form.reset();
      syncSubject();
      status.textContent = 'Sua mensagem foi enviada. Obrigado pelo contato!';
      status.hidden = false;
    } else window.LOGARITMOS_FORMS.failure(form, status, result);
  });
})();
