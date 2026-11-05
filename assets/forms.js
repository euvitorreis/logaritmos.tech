(() => {
  'use strict';
  // Public submission URLs only. No account key or destination override is sent.
  async function send(endpoint, payload) {
    let target;
    try { target = new URL(endpoint); } catch { return { ok: false, kind: 'unavailable' }; }
    if (target.origin !== 'https://formspree.io' || !/^\/f\/[a-zA-Z0-9]+$/.test(target.pathname)) {
      return { ok: false, kind: 'unavailable' };
    }
    try {
      const response = await fetch(target.href, {
        method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin',
        signal: AbortSignal.timeout(25000), body: JSON.stringify(payload)
      });
      const body = await response.json().catch(() => null);
      if (response.ok && body && typeof body === 'object' && body.ok !== false && body.success !== false && !body.error && !body.errors) {
        return { ok: true };
      }
      if (response.status === 429) return { ok: false, kind: 'limit' };
      const reasons = [body?.error, ...(Array.isArray(body?.errors) ? body.errors.map(item => `${item.code || ''} ${item.message || ''}`) : [])].join(' ');
      if (/captcha|challenge|verification|verify/i.test(reasons) || response.status === 403 || (response.ok && !body)) {
        return { ok: false, kind: 'verification' };
      }
      return { ok: false, kind: 'rejected' };
    } catch {
      // A timeout can happen after acceptance. Keep the inputs and never retry automatically.
      return { ok: false, kind: 'unknown' };
    }
  }

  function lock(form) {
    const controls = [...form.querySelectorAll('input,select,textarea,button')].map(control => [control, control.disabled]);
    controls.forEach(([control]) => { control.disabled = true; });
    form.setAttribute('aria-busy', 'true');
    return () => {
      controls.forEach(([control, disabled]) => { control.disabled = disabled; });
      form.removeAttribute('aria-busy');
    };
  }

  function failure(form, status, result) {
    status.hidden = false;
    status.replaceChildren();
    const text = document.createElement('span');
    text.textContent = result.kind === 'limit'
      ? 'O serviço atingiu um limite de envios. Aguarde antes de tentar novamente.'
      : result.kind === 'unknown'
        ? 'Não conseguimos confirmar o envio. Aguarde um momento antes de tentar novamente; sua solicitação pode já ter sido recebida.'
        : result.kind === 'verification'
          ? 'Não foi possível concluir o envio aqui. Você pode continuar na página de verificação do formulário.'
          : 'Não foi possível enviar. Confira os dados e tente novamente mais tarde.';
    status.append(text);
    if (result.kind === 'verification') {
      const verify = document.createElement('button');
      verify.type = 'button';
      verify.className = 'btn form-verify';
      verify.textContent = 'Continuar com verificação';
      verify.addEventListener('click', () => {
        if (form.reportValidity()) HTMLFormElement.prototype.submit.call(form);
      });
      status.append(verify);
    }
  }
  window.LOGARITMOS_FORMS = Object.freeze({ send, lock, failure });
})();
