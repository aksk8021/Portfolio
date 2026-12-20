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

function initTopicChips(form) {
  const subjectInput = form.querySelector('#contact-subject');
  const chips = Array.from(form.querySelectorAll('.contact-topic-chip'));
  if (!subjectInput || !chips.length) return;

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const topic = chip.dataset.topic || '';
      const wasActive = chip.classList.contains('is-active');
      chips.forEach(c => c.classList.remove('is-active'));
      if (wasActive) {
        if (subjectInput.value === topic) subjectInput.value = '';
      } else {
        chip.classList.add('is-active');
        subjectInput.value = topic;
        subjectInput.focus();
      }
    });
  });

  subjectInput.addEventListener('input', () => {
    const val = subjectInput.value.trim();
    chips.forEach(c => c.classList.toggle('is-active', c.dataset.topic === val));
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
  let firstInteractionAt = 0;
  form.addEventListener('input', () => { if (!firstInteractionAt) firstInteractionAt = Date.now(); }, { once: true });

  const setStatus = (text, kind = '') => {
    status.textContent = text;
    status.classList.toggle('is-success', kind === 'success');
    status.classList.toggle('is-error', kind === 'error');
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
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
    if (firstInteractionAt && Date.now() - firstInteractionAt < 1800) {
      setStatus('Please take a moment to review your message before sending.', 'error');
      return;
    }

    const endpoint = PORTFOLIO_CONFIG.formspreeEndpoint;
    if (!endpoint || endpoint === 'FORMSPREE_ENDPOINT') {
      setStatus('Contact form setup is incomplete. Please use the email link instead.', 'error');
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
      form.querySelectorAll('.contact-topic-chip').forEach(c => c.classList.remove('is-active'));
      form.querySelector('#contact-message')?.dispatchEvent(new Event('input'));
      setStatus('Thanks — your message has been sent.', 'success');
    } catch (_) {
      setStatus('Sorry, your message could not be sent. Please email me directly.', 'error');
    } finally {
      submit.disabled = false;
      submit.innerHTML = original;
      window.lucide?.createIcons();
    }
  });
}
