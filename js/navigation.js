import { SITE_SECTIONS } from './config.js';

export function initNavigation(scrollEngine) {
  const toggle = document.querySelector('#menu-toggle');
  const nav = document.querySelector('#primary-navigation');
  const indicator = document.querySelector('#nav-indicator');
  const header = document.querySelector('.site-header');
  const pageCode = document.querySelector('#header-page-code');
  const pageLabel = document.querySelector('#header-page-label');
  const pageTicks = Array.from(document.querySelectorAll('#header-page-ticks i'));
  if (!nav) return { setActive: () => {}, refreshIndicator: () => {} };

  const navLinks = Array.from(nav.querySelectorAll('a[data-nav-link]'));
  let activeId = '';

  const isMobileViewport = () => window.matchMedia('(max-width: 940px)').matches;

  const moveIndicator = link => {
    if (!indicator || !nav) return;
    if (isMobileViewport() || !link) {
      indicator.style.opacity = '0';
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const x = linkRect.left - navRect.left;
    const width = linkRect.width;
    indicator.style.opacity = '1';
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translate3d(${x}px, 0, 0)`;
  };

  const updateTelemetry = sectionId => {
    const info = SITE_SECTIONS[sectionId] || SITE_SECTIONS.home;
    if (pageCode) pageCode.textContent = info.code;
    if (pageLabel) pageLabel.textContent = info.label.toUpperCase();
    pageTicks.forEach((tick, i) => tick.classList.toggle('is-active', i <= info.idx));
  };

  const setActive = sectionId => {
    if (sectionId === activeId) return;
    activeId = sectionId;
    let activeLink = null;
    navLinks.forEach(link => {
      const matches = link.dataset.navLink === sectionId;
      link.classList.toggle('active', matches);
      if (matches) {
        link.setAttribute('aria-current', 'location');
        activeLink = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    moveIndicator(activeLink);
    updateTelemetry(sectionId);

    document.querySelectorAll('.runway-dot').forEach(dot => {
      dot.classList.toggle('is-active', dot.dataset.scrollTarget === sectionId);
    });
  };

  const isMenuOpen = () => nav.classList.contains('is-open');

  const closeMenu = ({ restoreFocus = false } = {}) => {
    if (!toggle || !isMenuOpen()) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    toggle.innerHTML = '<i data-lucide="menu" aria-hidden="true"></i>';
    window.lucide?.createIcons();
    if (restoreFocus) toggle.focus();
  };

  const openMenu = () => {
    if (!toggle || isMenuOpen()) return;
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation');
    toggle.innerHTML = '<i data-lucide="x" aria-hidden="true"></i>';
    window.lucide?.createIcons();
    requestAnimationFrame(() => {
      if (isMenuOpen()) navLinks[0]?.focus();
    });
  };

  if (toggle) {
    toggle.addEventListener('click', () => {
      if (isMenuOpen()) closeMenu({ restoreFocus: true });
      else openMenu();
    });
  }

  nav.addEventListener('keydown', event => {
    if (!isMenuOpen() || !isMobileViewport() || !navLinks.length) return;
    const currentIdx = navLinks.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      navLinks[(currentIdx + 1 + navLinks.length) % navLinks.length].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      navLinks[(currentIdx - 1 + navLinks.length) % navLinks.length].focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      navLinks[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      navLinks[navLinks.length - 1].focus();
    }
  });

  header?.addEventListener('focusout', event => {
    if (!isMenuOpen()) return;
    const nextTarget = event.relatedTarget;
    if (nextTarget && !header.contains(nextTarget)) {
      closeMenu({ restoreFocus: false });
    }
  });

  const navigateTrigger = trigger => {
    const targetId = trigger.dataset.scrollTarget || trigger.getAttribute('href')?.slice(1);
    if (!targetId) return false;
    const target = document.getElementById(targetId);
    if (!target) return false;

    closeMenu({ restoreFocus: false });
    if (scrollEngine?.scrollToSection) scrollEngine.scrollToSection(targetId);
    else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  };

  document.addEventListener('click', event => {
    if (isMenuOpen()) {
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      const clickedInside = path.length
        ? (path.includes(nav) || (toggle && path.includes(toggle)))
        : (nav.contains(event.target) || toggle?.contains(event.target));
      if (!clickedInside) {
        closeMenu({ restoreFocus: false });
      }
    }
    const trigger = event.target.closest?.('[data-scroll-target], .primary-nav a[href^="#"]');
    if (!trigger) return;
    if (navigateTrigger(trigger)) event.preventDefault();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu({ restoreFocus: true });
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('[data-scroll-target][role="button"]')) {
      if (navigateTrigger(event.target)) event.preventDefault();
    }
  });

  window.addEventListener('resize', () => {
    if (!isMobileViewport() && isMenuOpen()) {
      closeMenu({ restoreFocus: false });
    }
    const activeLink = navLinks.find(link => link.dataset.navLink === activeId) || null;
    moveIndicator(activeLink);
  }, { passive: true });

  const syncHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  return {
    setActive,
    refreshIndicator: () => {
      const activeLink = navLinks.find(link => link.dataset.navLink === activeId) || null;
      moveIndicator(activeLink);
    }
  };
}
