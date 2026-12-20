import { SITE_PROFILE } from './config/site.js';
import { PORTFOLIO_CONFIG } from './config/contact.js';

function initCopyEmail() {
  const btn = document.querySelector('#copy-email-btn');
  if (!btn) return;
  const email = SITE_PROFILE.email;
  let resetTimer = 0;

  const fallbackCopy = text => {
    try {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      const ok = document.execCommand('copy');
      temp.remove();
      return ok;
    } catch (_) {
      return false;
    }
  };

  btn.addEventListener('click', async () => {
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await Promise.race([
          navigator.clipboard.writeText(email).then(() => { copied = true; }),
          new Promise((_, reject) => window.setTimeout(() => reject(new Error('timeout')), 350))
        ]);
      } catch (_) {
        copied = fallbackCopy(email);
      }
    } else {
      copied = fallbackCopy(email);
    }

    btn.classList.toggle('is-copied', copied);
    btn.innerHTML = copied
      ? '<i data-lucide="check" aria-hidden="true"></i><span>Copied</span>'
      : '<i data-lucide="copy" aria-hidden="true"></i><span>Failed</span>';
    btn.setAttribute('aria-label', copied ? 'Email address copied' : 'Could not copy email address');
    window.lucide?.createIcons();

    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      btn.classList.remove('is-copied');
      btn.innerHTML = '<i data-lucide="copy" aria-hidden="true"></i><span>Copy</span>';
      btn.setAttribute('aria-label', 'Copy email address');
      window.lucide?.createIcons();
    }, 2000);
  });
}

const REQUEST_TIMEOUT_MS = 10000;

function initTopicChips(form) {
  const subjectInput = form.querySelector('#contact-subject');
  const chips = Array.from(form.querySelectorAll('.contact-topic-chip'));
  if (!subjectInput || !chips.length) return;

  const syncChipStates = activeChip => {
    chips.forEach(chip => {
      const selected = chip === activeChip;
      chip.classList.toggle('is-active', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });
  };

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const topic = chip.dataset.topic || '';
      const wasActive = chip.classList.contains('is-active');
      if (wasActive) {
        syncChipStates(null);
        if (subjectInput.value === topic) subjectInput.value = '';
      } else {
        syncChipStates(chip);
        subjectInput.value = topic;
        subjectInput.focus();
      }
    });
  });

  subjectInput.addEventListener('input', () => {
    const val = subjectInput.value.trim();
    const matched = chips.find(c => c.dataset.topic === val) || null;
    syncChipStates(matched);
  });
}

function initMessageCounter(form) {
  const textarea = form.querySelector('#contact-message');
  const counter = form.querySelector('#contact-char-count');
  if (!textarea || !counter) return;

  const update = () => {
    const len = textarea.value.length;
    counter.textContent = `${len} ${len === 1 ? 'char' : 'chars'}`;
    counter.classList.toggle('is-ready', len >= 10);
  };
  textarea.addEventListener('input', update);
  update();
}

export function initContactForm() {
  initCopyEmail();

  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  if (!form || !status) return;

  initTopicChips(form);
  initMessageCounter(form);

  const messageInput = form.querySelector('#contact-message');
  const emailInput = form.querySelector('#contact-email');
  const nameInput = form.querySelector('#contact-name');
  const subjectInput = form.querySelector('#contact-subject');
  let isSubmitting = false;

  const setStatus = (text, kind = '') => {
    status.textContent = text;
    status.classList.toggle('is-success', kind === 'success');
    status.classList.toggle('is-error', kind === 'error');
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (isSubmitting) return;
    setStatus('');

    const honeypot = form.querySelector('[name="_gotcha"]');
    if (honeypot?.value.trim()) return;
    if (!form.reportValidity()) return;

    const email = emailInput?.value.trim() || '';
    const message = messageInput?.value.trim() || '';
    const subject = subjectInput?.value.trim() || '';
    const name = nameInput?.value.trim() || '';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
    const blockedTerms = /\b(?:fuck|f[u*]ck|shit|sh[i1]t|bitch|b[i1]tch|asshole|bastard|motherfucker)\b/i;
    const spamPatterns = /(?:buy\s+now|guaranteed\s+profit|casino\s+bonus|crypto\s+investment|seo\s+backlinks|click\s+this\s+link)/i;
    const urlCount = (message.match(/https?:\/\//gi) || []).length;

    if (!emailPattern.test(email)) {
      emailInput?.setCustomValidity('Enter a valid email address.');
      emailInput?.reportValidity();
      emailInput?.setCustomValidity('');
      return;
    }
    if (name.length < 2 || name.length > 80 || subject.length > 120 || message.length < 10 || message.length > 2000) {
      setStatus('Please check the name, subject, and message length before sending.', 'error');
      return;
    }
    if (blockedTerms.test([name, subject, message].join(' '))) {
      setStatus('Please revise the message and keep the language professional.', 'error');
      return;
    }
    if (spamPatterns.test(message) || urlCount > 2) {
      setStatus('This message looks like unsolicited promotion. Please remove promotional links or content.', 'error');
      return;
    }
    const endpoint = PORTFOLIO_CONFIG.formspreeEndpoint;
    if (!endpoint || endpoint === 'FORMSPREE_ENDPOINT') {
      setStatus('Contact form setup is incomplete. Please use the email link instead.', 'error');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setStatus('You appear to be offline. Please check your connection or email me directly.', 'error');
      return;
    }

    // Keep the configured inbox endpoint on the form itself as a progressive fallback.
    form.action = endpoint;
    form.method = 'POST';

    const submit = form.querySelector('[type="submit"]');
    if (!submit) return;
    const original = submit.innerHTML;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    isSubmitting = true;
    form.setAttribute('aria-busy', 'true');
    submit.disabled = true;
    submit.textContent = 'Sending…';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });

      const contentType = response.headers?.get('content-type') || '';
      const isJson = contentType.toLowerCase().includes('application/json');
      let payload = null;
      if (isJson) {
        try {
          payload = await response.json();
        } catch (_) {
          payload = null;
        }
      }

      if (!response.ok) {
        const apiMessage = Array.isArray(payload?.errors) && payload.errors.length
          ? payload.errors.map(err => err?.message).filter(Boolean).join(' ')
          : (typeof payload?.error === 'string' ? payload.error : '');
        const detail = apiMessage
          ? apiMessage
          : `Server returned HTTP ${response.status}.`;
        setStatus(`Could not send your message. ${detail} Please try again or email me directly.`, 'error');
        return;
      }

      if (!isJson || !payload || payload.ok === false) {
        setStatus('Received an unexpected response from the mail service. Please try again or email me directly.', 'error');
        return;
      }

      form.reset();
      form.querySelectorAll('.contact-topic-chip').forEach(chip => {
        chip.classList.remove('is-active');
        chip.setAttribute('aria-pressed', 'false');
      });
      form.querySelector('#contact-message')?.dispatchEvent(new Event('input'));
      setStatus('Thanks — your message has been sent.', 'success');
    } catch (error) {
      if (error?.name === 'AbortError') {
        setStatus('Request timed out. Please try again or email me directly.', 'error');
      } else if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setStatus('You appear to be offline. Please check your connection or email me directly.', 'error');
      } else {
        setStatus('Sorry, your message could not be sent due to a network error. Please try again or email me directly.', 'error');
      }
    } finally {
      window.clearTimeout(timeoutId);
      isSubmitting = false;
      form.removeAttribute('aria-busy');
      submit.disabled = false;
      submit.innerHTML = original;
      window.lucide?.createIcons();
    }
  });
}
