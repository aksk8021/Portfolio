import { initTheme } from './theme.js';
import { initNavigation } from './navigation.js';
import { initScrollEngine } from './scroll-engine.js';
import { initRunwayScroll } from './runway-scroll.js';
import { initContactForm } from './contact.js';
import { initPhoneShowcase } from './phone-showcase.js';
import { initExperienceTabs } from './experience-tabs.js';
import { initDynamicHeadline } from './dynamic-headline.js';
import { SITE_PROFILE, SITE_SECTIONS } from './config/site.js';
import { PORTFOLIO_CONFIG } from './config/contact.js';

// Expose global references for easy inspection or external snippets
window.SITE_PROFILE = SITE_PROFILE;
window.SITE_SECTIONS = SITE_SECTIONS;

function isPlaceholder(value, placeholder) {
  return !value || value.trim() === placeholder;
}

function googleDriveImageUrl(url) {
  if (!url || url === 'GOOGLE_DRIVE_PROFILE_IMAGE_URL') return '';
  const match = url.match(/\/file\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/);
  return match ? `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1200` : url;
}

function initSiteProfile() {
  const { fullName, initials, shortRole, location, email, linkedinUrl, githubUrl, leetcodeUrl } = SITE_PROFILE;
  const cleanGithub = githubUrl.replace(/\/+$/, '');

  document.title = `${fullName} | Software Engineer`;

  const authorMeta = document.querySelector('meta[name="author"]');
  if (authorMeta) authorMeta.setAttribute('content', fullName);

  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) {
    descMeta.setAttribute(
      'content',
      `${fullName} — Software Engineer focused on Android platform and system-level development, Kotlin, Java and AOSP.`
    );
  }

  document.querySelectorAll('[data-site-name]').forEach(el => {
    el.textContent = fullName;
  });
  document.querySelectorAll('[data-site-name-upper]').forEach(el => {
    el.textContent = fullName.toUpperCase();
  });
  document.querySelectorAll('[data-site-initials]').forEach(el => {
    el.textContent = initials;
  });
  document.querySelectorAll('[data-site-role]').forEach(el => {
    el.textContent = shortRole.toUpperCase();
  });
  document.querySelectorAll('[data-site-location]').forEach(el => {
    el.textContent = location.toUpperCase();
  });
  document.querySelectorAll('[data-site-alt]').forEach(el => {
    el.setAttribute('alt', `Portrait of ${fullName}`);
  });
  document.querySelectorAll('[data-site-home-label]').forEach(el => {
    el.setAttribute('aria-label', `${fullName} home`);
  });

  document.querySelectorAll('[data-site-email]').forEach(link => {
    link.setAttribute('href', `mailto:${email}`);
    const labelTarget = link.querySelector('[data-site-email-text]') || (link.hasAttribute('data-site-email-text') ? link : null);
    if (labelTarget) labelTarget.textContent = email;
  });

  document.querySelectorAll('[data-site-linkedin]').forEach(link => {
    link.setAttribute('href', linkedinUrl);
  });
  document.querySelectorAll('[data-site-github]').forEach(link => {
    link.setAttribute('href', githubUrl);
  });
  document.querySelectorAll('[data-site-github-repo]').forEach(link => {
    const repo = link.getAttribute('data-site-github-repo');
    if (repo) link.setAttribute('href', `${cleanGithub}/${repo.replace(/^\/+/, '')}`);
  });
  document.querySelectorAll('[data-site-leetcode]').forEach(link => {
    link.setAttribute('href', leetcodeUrl);
  });
}

function initSiteSections() {
  document.querySelectorAll('[data-section-label]').forEach(el => {
    const info = SITE_SECTIONS[el.dataset.sectionLabel];
    if (!info) return;
    const prefix = el.dataset.sectionPrefix || '';
    const suffix = el.dataset.sectionSuffix || '';
    const format = el.dataset.sectionFormat;
    let text = info.label;
    if (format === 'upper') text = text.toUpperCase();
    else if (format === 'lower') text = text.toLowerCase();
    el.textContent = `${prefix}${text}${suffix}`;
  });

  document.querySelectorAll('[data-section-code-label]').forEach(el => {
    const info = SITE_SECTIONS[el.dataset.sectionCodeLabel];
    if (info) el.textContent = `${info.num} / ${info.label.toUpperCase()}`;
  });

  Object.entries(SITE_SECTIONS).forEach(([id, info]) => {
    const section = document.getElementById(id);
    if (section) section.dataset.pageLabel = info.label;
  });

  document.querySelectorAll('.scroll-cue[data-scroll-target]').forEach(btn => {
    const info = SITE_SECTIONS[btn.dataset.scrollTarget];
    if (info) btn.setAttribute('aria-label', `Scroll to ${info.label} section`);
  });

  document.querySelectorAll('.runway-dot[data-scroll-target]').forEach(dot => {
    const info = SITE_SECTIONS[dot.dataset.scrollTarget];
    if (!info) return;
    dot.dataset.tooltip = info.label;
    dot.setAttribute('aria-label', `Jump to ${info.label}`);
  });
}

function initExternalAssets() {
  const resumeUrl = PORTFOLIO_CONFIG.resumeUrl;
  document.querySelectorAll('[data-resume-link]').forEach(link => {
    if (isPlaceholder(resumeUrl, 'GOOGLE_DRIVE_RESUME_URL')) {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      link.classList.add('is-unconfigured');
      return;
    }
    link.href = resumeUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.removeAttribute('aria-disabled');
    link.classList.remove('is-unconfigured');
  });

  const imageUrl = googleDriveImageUrl(SITE_PROFILE.profileImageUrl);
  document.querySelectorAll('[data-profile-image]').forEach(image => {
    if (imageUrl && image.getAttribute('src') !== imageUrl) {
      image.src = imageUrl;
    }
    const frame = image.closest('.portrait-frame');
    if (frame) {
      const markLoaded = () => frame.classList.add('is-loaded');
      if (image.complete && image.naturalWidth > 0) markLoaded();
      else {
        image.addEventListener('load', markLoaded, { once: true });
        image.addEventListener('error', markLoaded, { once: true });
      }
    }
  });
}

function initPointerSpotlight() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.addEventListener('pointermove', event => {
    const card = event.target.closest('.spotlight-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mx', `${x}%`);
    card.style.setProperty('--my', `${y}%`);
  }, { passive: true });
}

function initPortraitTilt() {
  const stage = document.querySelector('#portrait-stage');
  if (!stage) return;
  if (window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;

  const container = stage.closest('.hero-visual') || stage;
  let rafId = 0;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  const render = () => {
    rafId = 0;
    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    stage.style.transform = `perspective(1000px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;
    if (Math.abs(targetX - currentX) > 0.04 || Math.abs(targetY - currentY) > 0.04) {
      rafId = requestAnimationFrame(render);
    }
  };

  container.addEventListener('pointermove', event => {
    const rect = container.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    targetY = px * 7;
    targetX = -py * 6;
    if (!rafId) rafId = requestAnimationFrame(render);
  }, { passive: true });

  container.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    if (!rafId) rafId = requestAnimationFrame(render);
  });
}

function initCurrentYear() {
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll('#current-year, .current-year').forEach(el => {
    el.textContent = currentYear;
  });
}

function initIcons() {
  window.lucide?.createIcons();
}

function init() {
  initSiteProfile();
  initSiteSections();
  initIcons();
  initTheme();
  initContactForm();
  initExternalAssets();
  initCurrentYear();
  initPointerSpotlight();
  initPortraitTilt();
  initPhoneShowcase();
  initExperienceTabs();
  initDynamicHeadline();

  const navRef = { current: null };
  const scrollEngine = initScrollEngine({
    onActiveSectionChange: sectionId => navRef.current?.setActive(sectionId)
  });
  navRef.current = initNavigation(scrollEngine);
  initRunwayScroll(scrollEngine);

  const initialId = scrollEngine.getActiveSectionId();
  navRef.current.setActive(initialId);
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => navRef.current?.refreshIndicator());
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
