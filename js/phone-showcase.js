import { PHONE_ROLES } from './config/experience.js';
import { PHONE_EDUCATION, SCRAPBOOK_PROFILE, PET_PHOTOS } from './config/about.js';

function renderRolesRecycler(listEl, countEl) {
  if (!listEl) return;
  const roles = Array.isArray(PHONE_ROLES) ? PHONE_ROLES : [];
  const count = roles.length;

  listEl.innerHTML = roles
    .map(role => {
      const liveClass = role.live ? ' ps-role-live' : '';
      const chipClass = role.live ? 'status-chip' : 'status-chip status-chip-muted';
      const dotHtml = role.live ? '<i aria-hidden="true"></i>' : '';
      const summaryHtml = role.summary
        ? `<p class="ps-role-desc">${escapeHtml(role.summary)}</p>`
        : '';
      return `
        <div class="ps-role-card${liveClass}">
          <div class="ps-card-top">
            <span class="mono-label">${escapeHtml(role.kicker)}</span>
            <span class="${chipClass}">${dotHtml}${escapeHtml(role.status)}</span>
          </div>
          <div class="ps-role-main">
            <strong>${escapeHtml(role.company)}</strong>
            <span class="ps-sub">${escapeHtml(role.title)}</span>
            ${summaryHtml}
          </div>
          <div class="ps-card-foot">
            <span class="mono-meta">${escapeHtml(role.dates)}</span>
            <span class="mono-meta accent-meta">${escapeHtml(role.domain)}</span>
          </div>
        </div>
      `;
    })
    .join('');

  listEl.dataset.count = String(count);
  const fixedScrollMode = count >= 4;
  listEl.classList.toggle('is-scrollable', fixedScrollMode);

  const syncRoleMeta = () => {
    const overflows = listEl.scrollHeight > listEl.clientHeight + 1;
    const showScroll = fixedScrollMode || overflows;
    if (countEl) {
      countEl.textContent = `${count} ${count === 1 ? 'ENTRY' : 'ENTRIES'}${showScroll ? ' · SCROLL' : ''}`;
    }
  };

  syncRoleMeta();
  requestAnimationFrame(syncRoleMeta);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncRoleMeta);
  }
  if ('ResizeObserver' in window) {
    if (listEl._roleResizeObserver) listEl._roleResizeObserver.disconnect();
    const ro = new ResizeObserver(syncRoleMeta);
    ro.observe(listEl);
    listEl._roleResizeObserver = ro;
  } else if (!listEl._roleResizeBound) {
    window.addEventListener('resize', syncRoleMeta, { passive: true });
    listEl._roleResizeBound = true;
  }
}

function initEducationTabs(rootEl) {
  if (!rootEl) return;
  const tablist = rootEl.querySelector('#edu-tablist');
  const panel = rootEl.querySelector('#edu-tabpanel');
  const tabs = Array.from(rootEl.querySelectorAll('.edu-tab'));
  if (!tablist || !panel || !tabs.length || !Array.isArray(PHONE_EDUCATION)) return;

  const renderPanel = item => {
    if (!item) return;
    const badgeHtml = item.placeholder
      ? '<span class="edu-placeholder-badge">PLACEHOLDER</span>'
      : '';
    panel.classList.toggle('is-placeholder', Boolean(item.placeholder));
    panel.innerHTML = `
      <div class="edu-panel-head">
        <strong class="edu-qual">${escapeHtml(item.qualification)}</strong>
        ${badgeHtml}
      </div>
      <span class="ps-sub edu-inst">${escapeHtml(item.institution)}</span>
      <div class="edu-meta-grid">
        <div class="edu-meta-item">
          <span class="mono-label">BOARD / UNIV</span>
          <span class="edu-meta-val">${escapeHtml(item.board)}</span>
        </div>
        <div class="edu-meta-item">
          <span class="mono-label">${escapeHtml(item.resultLabel || 'RESULT')}</span>
          <span class="edu-meta-val edu-result-val">${escapeHtml(item.result)}</span>
        </div>
      </div>
    `;
  };

  let activeIdx = 0;

  const selectTab = (nextIdx, moveFocus = false) => {
    const count = Math.min(tabs.length, PHONE_EDUCATION.length);
    if (!count) return;
    const idx = ((nextIdx % count) + count) % count;
    const item = PHONE_EDUCATION[idx];
    activeIdx = idx;

    tabs.forEach((tab, i) => {
      const selected = i === idx;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });

    panel.setAttribute('aria-labelledby', tabs[idx].id);
    panel.classList.remove('is-swapping');
    renderPanel(item);
    requestAnimationFrame(() => panel.classList.add('is-swapping'));

    if (moveFocus) tabs[idx].focus();
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', event => {
      event.stopPropagation();
      selectTab(idx);
    });
  });

  tablist.addEventListener('keydown', event => {
    let targetIdx = null;
    if (event.key === 'ArrowRight') targetIdx = activeIdx + 1;
    else if (event.key === 'ArrowLeft') targetIdx = activeIdx - 1;
    else if (event.key === 'Home') targetIdx = 0;
    else if (event.key === 'End') targetIdx = tabs.length - 1;

    if (targetIdx !== null) {
      event.preventDefault();
      event.stopPropagation();
      selectTab(targetIdx, true);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.stopPropagation();
    }
  });

  selectTab(0);
}

function renderScrapbookProfile(rootEl) {
  if (!rootEl || !SCRAPBOOK_PROFILE) return;
  const p = SCRAPBOOK_PROFILE;

  const helloEl = rootEl.querySelector('#sb-hello');
  if (helloEl) helloEl.textContent = p.helloText;

  const nameEl = rootEl.querySelector('#sb-name');
  if (nameEl) {
    nameEl.innerHTML = `<span>${escapeHtml(p.nameLine1)}</span><span>${escapeHtml(p.nameLine2)}</span>`;
  }

  const roleEl = rootEl.querySelector('#sb-role');
  if (roleEl && p.roleLine) roleEl.textContent = p.roleLine;

  const statsEl = rootEl.querySelector('#sb-stats');
  if (statsEl && Array.isArray(p.stats)) {
    statsEl.innerHTML = p.stats
      .map(stat => `
        <li>
          <span class="sb-stat-label">${escapeHtml(stat.label)}</span>
          <span class="sb-stat-val${stat.placeholder ? ' is-placeholder' : ''}">${escapeHtml(stat.value)}</span>
        </li>
      `)
      .join('');
  }

  const bioEl = rootEl.querySelector('#sb-bio');
  if (bioEl) {
    bioEl.textContent = p.aboutText;
    bioEl.classList.toggle('sb-placeholder', Boolean(p.aboutIsPlaceholder));
  }

  const interestsEl = rootEl.querySelector('#sb-interests');
  if (interestsEl && Array.isArray(p.interests)) {
    interestsEl.innerHTML = p.interests.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  }

  const quoteHeadingEl = rootEl.querySelector('#sb-quote-heading');
  if (quoteHeadingEl && p.quoteHeading) quoteHeadingEl.textContent = p.quoteHeading;

  const quoteEl = rootEl.querySelector('#sb-quote');
  if (quoteEl) {
    quoteEl.textContent = p.quote;
    quoteEl.classList.toggle('sb-placeholder', Boolean(p.quoteIsPlaceholder));
  }

  if (p.extraSection) {
    const extraHeadingEl = rootEl.querySelector('#sb-extra-heading');
    const extraTextEl = rootEl.querySelector('#sb-extra-text');
    if (extraHeadingEl) extraHeadingEl.textContent = p.extraSection.heading;
    if (extraTextEl) {
      extraTextEl.textContent = p.extraSection.placeholderText;
      extraTextEl.classList.toggle('sb-placeholder', Boolean(p.extraSection.isPlaceholder));
    }
  }

  const petLabelEl = rootEl.querySelector('#sb-pet-label');
  if (petLabelEl && p.petsHeading) petLabelEl.textContent = p.petsHeading;

  initPetPhotoStack(rootEl);
}

function initPetPhotoStack(rootEl) {
  const stackEl = rootEl.querySelector('#sb-pet-stack');
  const nextBtn = rootEl.querySelector('#sb-pet-next');
  const countEl = rootEl.querySelector('#sb-pet-count');
  const captionEl = rootEl.querySelector('#sb-pet-caption');
  const dotsEl = rootEl.querySelector('#sb-pet-dots');
  if (!stackEl || stackEl.dataset.initialized === 'true') return;

  const photos = Array.isArray(PET_PHOTOS) ? PET_PHOTOS.filter(Boolean) : [];
  if (!photos.length) return;
  stackEl.dataset.initialized = 'true';

  const pawSvg = `
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
      <circle cx="15" cy="17" r="4" />
      <circle cx="24" cy="12" r="4.2" />
      <circle cx="33" cy="17" r="4" />
      <circle cx="38" cy="26" r="3.6" />
      <path d="M24 21c-6.8 0-12 5.4-12 10.6 0 4.4 3.4 7.4 7.8 7.4 1.8 0 3-.8 4.2-.8s2.4.8 4.2.8c4.4 0 7.8-3 7.8-7.4C36 26.4 30.8 21 24 21Z" />
    </svg>
  `;

  stackEl.innerHTML = photos
    .map((photo, idx) => {
      const hasUrl = Boolean(photo.imageUrl && String(photo.imageUrl).trim());
      const num = String(idx + 1).padStart(2, '0');
      const mediaHtml = hasUrl
        ? `<img src="${escapeHtml(photo.imageUrl)}" alt="${escapeHtml(photo.alt || photo.caption || `Pet photo ${idx + 1}`)}" referrerpolicy="no-referrer" decoding="async">`
        : `<div class="sb-polaroid-placeholder">${pawSvg}<span>Photo ${num}<br>placeholder</span></div>`;
      return `
        <button type="button" class="sb-polaroid-card" data-pet-index="${idx}" data-stack-pos="${idx}"
          aria-label="Pet photo ${idx + 1} of ${photos.length}. Activate to show next photo.">
          <span class="sb-polaroid-media">${mediaHtml}</span>
          <span class="sb-polaroid-foot">${num}</span>
        </button>
      `;
    })
    .join('');

  if (dotsEl) {
    dotsEl.innerHTML = photos
      .map((_, i) => `<i class="${i === 0 ? 'is-active' : ''}"></i>`)
      .join('');
  }

  const cards = Array.from(stackEl.querySelectorAll('.sb-polaroid-card'));
  const dots = dotsEl ? Array.from(dotsEl.querySelectorAll('i')) : [];
  let frontIdx = 0;
  let animating = false;

  const syncMeta = () => {
    const current = photos[frontIdx];
    const num = String(frontIdx + 1).padStart(2, '0');
    const total = String(photos.length).padStart(2, '0');
    if (countEl) countEl.textContent = `${num} / ${total}`;
    if (captionEl) captionEl.textContent = current?.caption || '';
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === frontIdx));
  };

  const applyPositions = () => {
    cards.forEach((card, idx) => {
      const pos = (idx - frontIdx + photos.length) % photos.length;
      const depth = Math.min(pos, 3);
      card.dataset.stackPos = String(depth);
      card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      card.tabIndex = pos === 0 ? 0 : -1;
    });
    syncMeta();
  };

  const showNext = event => {
    if (event) event.stopPropagation();
    if (photos.length <= 1 || animating) return;
    animating = true;

    const leavingCard = cards[frontIdx];
    leavingCard.classList.add('is-leaving');

    window.setTimeout(() => {
      frontIdx = (frontIdx + 1) % photos.length;
      leavingCard.classList.remove('is-leaving');
      applyPositions();
      window.setTimeout(() => { animating = false; }, 260);
    }, 220);
  };

  if (nextBtn) {
    nextBtn.hidden = photos.length <= 1;
    nextBtn.addEventListener('click', showNext);
  }

  stackEl.addEventListener('click', event => {
    const card = event.target.closest('.sb-polaroid-card');
    if (!card) return;
    event.stopPropagation();
    if (card.dataset.stackPos === '0') showNext(event);
  });

  stackEl.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      showNext();
    }
  });

  applyPositions();
}

function isolateWheelScroll(container) {
  if (!container) return;
  container.addEventListener('wheel', event => {
    const hasOverflow = container.scrollHeight > container.clientHeight + 1;
    if (!hasOverflow) return;
    // Keep wheel gestures inside the phone pane so reaching top/bottom never flings the outer page away
    event.stopPropagation();
  }, { passive: true });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function initPhoneShowcase() {
  const foldable = document.querySelector('#foldable-device');
  const heroLayout = document.querySelector('#hero-layout');
  const screen = document.querySelector('#phone-screen');
  const foldToggle = document.querySelector('#fold-toggle');
  const foldLabel = document.querySelector('#fold-toggle-label');
  const coverSwitch = document.querySelector('#cover-view-switch');
  const roleList = document.querySelector('#phone-roles-list');
  const roleCount = document.querySelector('#phone-roles-count');
  if (!foldable || !screen) return;

  const stackList = screen.querySelector('.ps-stack-list');
  const scrapbookView = document.querySelector('#scrapbook-view');

  renderRolesRecycler(roleList, roleCount);
  initEducationTabs(screen);
  renderScrapbookProfile(scrapbookView);

  const slides = Array.from(screen.querySelectorAll('.phone-slide'));
  const dots = Array.from(screen.querySelectorAll('.phone-tab-dot'));
  const counter = screen.querySelector('#phone-step-counter');
  const hint = screen.querySelector('#phone-tap-hint');
  const clock = foldable.querySelector('#phone-clock');
  const rightClock = foldable.querySelector('#phone-clock-right');

  const HINTS = [
    'Tap screen · Capabilities',
    'Tap screen · Education & craft',
    'Tap screen · Back to roles'
  ];

  let active = 0;
  let isFolded = true;
  let coverMode = 'app'; // 'app' | 'about' when folded

  const updateClock = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const text = `${hh}:${mm}`;
    if (clock) clock.textContent = text;
    if (rightClock) rightClock.textContent = text;
  };

  const spawnFocusPulse = (container, event) => {
    if (!container || !event || typeof event.clientX !== 'number') return;

    const rect = container.getBoundingClientRect();

    const pulse = document.createElement('span');
    pulse.className = 'phone-focus-pulse';

    pulse.style.left = `${event.clientX - rect.left}px`;
    pulse.style.top = `${event.clientY - rect.top}px`;

    container.appendChild(pulse);

    window.setTimeout(() => pulse.remove(), 650);
  };

  const setSlide = (nextIndex, sourceEvent) => {
    const target = ((nextIndex % slides.length) + slides.length) % slides.length;
    if (target === active && !sourceEvent) return;

    slides.forEach((slide, idx) => {
      slide.classList.remove('is-active', 'is-prev', 'is-next');
      if (idx === target) {
        slide.classList.add('is-active');
        slide.setAttribute('aria-hidden', 'false');
      } else {
        slide.classList.add(idx < target ? 'is-prev' : 'is-next');
        slide.setAttribute('aria-hidden', 'true');
      }
    });

    dots.forEach((dot, idx) => {
      const selected = idx === target;
      dot.classList.toggle('is-active', selected);
      dot.setAttribute('aria-selected', String(selected));
    });

    if (counter) counter.textContent = `0${target + 1} / 0${slides.length}`;
    if (hint) hint.textContent = HINTS[target] || 'Tap screen to explore';

    active = target;
    if (sourceEvent) spawnFocusPulse(screen, sourceEvent);
  };

  const leftPane = foldable.querySelector('.fold-left-pane');
  const rightPane = foldable.querySelector('.fold-right-pane');

  const syncPaneAccessibility = (pane, hidden) => {
    if (!pane) return;
    pane.setAttribute('aria-hidden', String(hidden));
    if ('inert' in pane) pane.inert = hidden;
  };

  const syncFoldState = () => {
    const isUnfolded = !isFolded;
    foldable.classList.toggle('is-folded', isFolded);
    if (heroLayout) heroLayout.classList.toggle('is-device-folded', isFolded);
    foldable.dataset.coverView = coverMode;

    if (foldToggle) {
      foldToggle.setAttribute('aria-pressed', String(isUnfolded));
      foldToggle.setAttribute(
        'aria-label',
        isFolded
          ? 'Unfold device to show both App and About screens'
          : 'Fold device to show a single cover screen'
      );
    }
    if (foldLabel) foldLabel.textContent = isFolded ? 'Unfold device' : 'Fold device';

    if (coverSwitch) {
      coverSwitch.hidden = !isFolded;
      coverSwitch.setAttribute('aria-hidden', String(!isFolded));
      coverSwitch.querySelectorAll('button').forEach(btn => {
        const selected = btn.dataset.coverMode === coverMode;
        btn.classList.toggle('is-active', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });
    }

    syncPaneAccessibility(leftPane, isFolded && coverMode === 'about');
    syncPaneAccessibility(rightPane, isFolded && coverMode === 'app');
  };

  // Isolate mouse-wheel scrolling inside scrollable phone lists so page paging doesn't hijack it
  isolateWheelScroll(roleList);
  isolateWheelScroll(stackList);
  isolateWheelScroll(scrapbookView);

  // Tapping the left Android screen advances through the 3 launcher screens
  screen.addEventListener('click', event => {
    if (event.target.closest('a, button, [data-phone-ignore-tap]')) return;
    setSlide(active + 1, event);
  });

  // Direct tab dot jumps
  dots.forEach((dot, idx) => {
    dot.addEventListener('click', event => {
      event.stopPropagation();
      setSlide(idx, event);
    });
  });

  // Keyboard support when left screen is focused
  screen.addEventListener('keydown', event => {
    if (event.target.closest('a, button')) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopPropagation();
      setSlide(active + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      setSlide(active - 1);
    }
  });

  if (foldToggle) {
    foldToggle.addEventListener('click', () => {
      isFolded = !isFolded;
      if (!isFolded) coverMode = 'app';
      syncFoldState();
    });
  }

  if (coverSwitch) {
    coverSwitch.addEventListener('click', event => {
      const btn = event.target.closest('button[data-cover-mode]');
      if (!btn || !isFolded) return;
      coverMode = btn.dataset.coverMode === 'about' ? 'about' : 'app';
      syncFoldState();
    });
  }

  updateClock();
  window.setInterval(updateClock, 30000);
  setSlide(0);
  syncFoldState();
}
