import { PHONE_ROLES, PHONE_EDUCATION } from './config.js';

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
  const scrollable = count >= 4;
  listEl.classList.toggle('is-scrollable', scrollable);

  if (countEl) {
    countEl.textContent = `${count} ${count === 1 ? 'ENTRY' : 'ENTRIES'}${scrollable ? ' · SCROLL' : ''}`;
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

function isolateWheelScroll(container) {
  if (!container) return;
  container.addEventListener('wheel', event => {
    const hasOverflow = container.scrollHeight > container.clientHeight + 1;
    if (!hasOverflow) return;
    const canScrollDown = container.scrollTop + container.clientHeight < container.scrollHeight - 1;
    const canScrollUp = container.scrollTop > 1;
    if ((event.deltaY > 0 && canScrollDown) || (event.deltaY < 0 && canScrollUp)) {
      event.stopPropagation();
    }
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
  const rightPane = document.querySelector('#phone-right-pane');
  const rightViewToggle = document.querySelector('#right-view-toggle');
  const coverSwitch = document.querySelector('#cover-view-switch');
  const roleList = document.querySelector('#phone-roles-list');
  const roleCount = document.querySelector('#phone-roles-count');
  const stackList = screen.querySelector('.ps-stack-list');
  if (!foldable || !screen) return;

  renderRolesRecycler(roleList, roleCount);
  initEducationTabs(screen);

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
  let rightMode = 'photo'; // 'photo' | 'about'
  let coverMode = 'app'; // 'app' | 'photo' when folded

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

  const syncFoldState = () => {
    foldable.classList.toggle('is-folded', isFolded);
    if (heroLayout) heroLayout.classList.toggle('is-device-folded', isFolded);
    foldable.dataset.coverView = coverMode;
    if (foldToggle) foldToggle.setAttribute('aria-pressed', String(isFolded));
    if (foldLabel) foldLabel.textContent = isFolded ? 'Unfold device' : 'Fold device';
    if (coverSwitch) {
      coverSwitch.querySelectorAll('button').forEach(btn => {
        const selected = btn.dataset.coverMode === coverMode;
        btn.classList.toggle('is-active', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });
    }
  };

  const syncRightMode = () => {
    if (!rightPane) return;
    rightPane.dataset.rightMode = rightMode;
    if (rightViewToggle) {
      rightViewToggle.querySelectorAll('button').forEach(btn => {
        const selected = btn.dataset.rightMode === rightMode;
        btn.classList.toggle('is-active', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });
    }
  };

  // Isolate mouse-wheel scrolling inside scrollable phone lists so page paging doesn't hijack it
  isolateWheelScroll(roleList);
  isolateWheelScroll(stackList);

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

  // Subtle focus pulse on right display tap (Photo <-> About quick flip)
  if (rightPane) {
    rightPane.addEventListener('click', event => {
      if (event.target.closest('a, button, [data-phone-ignore-tap]')) return;
      rightMode = rightMode === 'photo' ? 'about' : 'photo';
      syncRightMode();
      spawnFocusPulse(rightPane, event);
    });
  }

  if (rightViewToggle) {
    rightViewToggle.addEventListener('click', event => {
      const btn = event.target.closest('button[data-right-mode]');
      if (!btn) return;
      event.stopPropagation();
      rightMode = btn.dataset.rightMode;
      syncRightMode();
    });
  }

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
      if (!btn) return;
      coverMode = btn.dataset.coverMode;
      syncFoldState();
    });
  }

  updateClock();
  window.setInterval(updateClock, 30000);
  setSlide(0);
  syncFoldState();
  syncRightMode();
}
