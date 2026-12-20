const PAGE_LABELS = {
  home: { code: '00 / 05', label: 'INTRO', idx: 0 },
  about: { code: '01 / 05', label: 'ABOUT', idx: 1 },
  experience: { code: '02 / 05', label: 'EXPERIENCE', idx: 2 },
  skills: { code: '03 / 05', label: 'TECHNICAL SKILLS', idx: 3 },
  work: { code: '04 / 05', label: 'PROJECTS', idx: 4 },
  contact: { code: '05 / 05', label: 'CONTACT', idx: 5 }
};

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

  const moveIndicator = link => {
    if (!indicator || !nav) return;
    const isMobile = window.matchMedia('(max-width: 940px)').matches;
    if (isMobile || !link) {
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
    const info = PAGE_LABELS[sectionId] || PAGE_LABELS.home;
    const navLink = navLinks.find(link => link.dataset.navLink === sectionId);
    const navText = navLink?.querySelector('span:last-child')?.textContent?.trim();
    if (pageCode) pageCode.textContent = info.code;
    if (pageLabel) pageLabel.textContent = navText ? navText.toUpperCase() : info.label;
    pageTicks.forEach((tick, i) => tick.classList.toggle('is-active', i <= info.idx));
  };

  const setActive = sectionId => {
    if (sectionId === activeId) return;
    activeId = sectionId;
    let activeLink = null;
    navLinks.forEach(link => {
      const matches = link.dataset.navLink === sectionId;
      link.classList.toggle('active', matches);
      if (matches) activeLink = link;
    });
    moveIndicator(activeLink);
    updateTelemetry(sectionId);

    document.querySelectorAll('.runway-dot').forEach(dot => {
      dot.classList.toggle('is-active', dot.dataset.scrollTarget === sectionId);
    });
  };

  const closeMenu = () => {
    if (!toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    toggle.innerHTML = '<i data-lucide="menu" aria-hidden="true"></i>';
    window.lucide?.createIcons();
  };

  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      toggle.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}" aria-hidden="true"></i>`;
      window.lucide?.createIcons();
    });
  }

  const navigateTrigger = trigger => {
    const targetId = trigger.dataset.scrollTarget || trigger.getAttribute('href')?.slice(1);
    if (!targetId) return false;
    const target = document.getElementById(targetId);
    if (!target) return false;

    closeMenu();
    if (scrollEngine?.scrollToSection) scrollEngine.scrollToSection(targetId);
    else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  };

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-scroll-target], .primary-nav a[href^="#"]');
    if (!trigger) return;
    if (navigateTrigger(trigger)) event.preventDefault();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('[data-scroll-target][role="button"]')) {
      if (navigateTrigger(event.target)) event.preventDefault();
    }
  });

  window.addEventListener('resize', () => {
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
