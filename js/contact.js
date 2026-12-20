import { PORTFOLIO_CONFIG } from './config.js';

export function initContactForm() {
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  if (!form || !status) return;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    status.textContent = '';

    if (!form.reportValidity()) return;
    const endpoint = PORTFOLIO_CONFIG.formspreeEndpoint;
    if (!endpoint || endpoint === 'FORMSPREE_ENDPOINT') {
      status.textContent = 'Contact form setup is incomplete. Please use the email link instead.';
      return;
    }

    const submit = form.querySelector('[type="submit"]');
    const original = submit.innerHTML;
    submit.disabled = true;
    submit.textContent = 'Sending…';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('Form submission failed');
      form.reset();
      status.textContent = 'Thanks — your message has been sent.';
    } catch (_) {
      status.textContent = 'Sorry, your message could not be sent. Please email me directly.';
    } finally {
      submit.disabled = false;
      submit.innerHTML = original;
      window.lucide?.createIcons();
    }
  });
}
