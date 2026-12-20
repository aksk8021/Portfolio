import { PHONE_ROLES } from './config/experience.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPanelHtml(role, index) {
  const num = String(index + 1).padStart(2, '0');
  const chipClass = role.live ? 'status-chip' : 'status-chip status-chip-muted';
  const dotHtml = role.live ? '<i aria-hidden="true"></i>' : '';
  const summary = role.detailSummary || role.summary || '';
  const contributions = Array.isArray(role.contributions) ? role.contributions.filter(Boolean) : [];
  const companyLabel = role.companyLabel || role.company.toUpperCase();
  const focus = role.focus || role.domain || '';

  const detailsHtml = contributions.length
    ? `
      <div class="contribution-grid" style="--contrib-count: ${contributions.length};">
        ${contributions
          .map(
            item => `
              <div class="contribution-item">
                <span class="fact-label">${escapeHtml(item.label)}</span>
                <p>${escapeHtml(item.text)}</p>
              </div>
            `
          )
          .join('')}
      </div>
    `
    : `
      <div class="exp-overview-strip">
        <div class="exp-overview-item">
          <span class="fact-label">ORGANIZATION</span>
          <strong>${escapeHtml(role.company)}</strong>
        </div>
        <div class="exp-overview-item">
          <span class="fact-label">DOMAIN</span>
          <strong>${escapeHtml(role.domain || 'ENGINEERING')}</strong>
        </div>
        <div class="exp-overview-item">
          <span class="fact-label">TIMELINE</span>
          <strong>${escapeHtml(role.dates)}</strong>
        </div>
        <div class="exp-overview-item">
          <span class="fact-label">STATUS</span>
          <strong>${escapeHtml(role.status)}</strong>
        </div>
      </div>
    `;

  const achievements = Array.isArray(role.achievements) ? role.achievements.filter(Boolean) : [];
  const achievementsHtml = achievements.length
    ? `
      <section class="achievement-section" aria-label="Key achievements">
        <div class="achievement-heading">
          <span class="fact-label">SELECTED ACHIEVEMENTS</span>
          <span class="achievement-rule" aria-hidden="true"></span>
        </div>
        <div class="achievement-grid">
          ${achievements.map(item => `
            <article class="achievement-item">
              <strong>${escapeHtml(item.value)}</strong>
              <span>${escapeHtml(item.label)}</span>
              ${item.detail ? `<p>${escapeHtml(item.detail)}</p>` : ''}
            </article>
          `).join('')}
        </div>
      </section>
    `
    : '';

  const footnoteHtml = role.footnote
    ? `<p class="experience-footnote">${escapeHtml(role.footnote)}</p>`
    : '';

  return `
    <span class="about-accent-rail" aria-hidden="true"><i></i></span>
    <div class="experience-topline">
      <div class="exp-kicker-group">
        <span class="company-kicker">${escapeHtml(companyLabel)}</span>
        <span class="${chipClass}">${dotHtml}${escapeHtml(role.status)}</span>
      </div>
      <span class="date-range">${escapeHtml(role.dates.toUpperCase())}</span>
    </div>
    <div class="experience-title-row">
      <div>
        <h3>${escapeHtml(role.title)}</h3>
        ${focus ? `<p class="role-focus">${escapeHtml(focus)}</p>` : ''}
      </div>
      <span class="experience-number" aria-hidden="true">${num}</span>
    </div>
    ${summary ? `<p class="experience-summary">${escapeHtml(summary)}</p>` : ''}
    ${detailsHtml}
    ${achievementsHtml}
    ${footnoteHtml}
  `;
}

export function initExperienceTabs() {
  const tablist = document.querySelector('#exp-tablist');
  const panel = document.querySelector('#exp-tabpanel');
  const metaEl = document.querySelector('#exp-count-meta');
  if (!tablist || !panel) return;

  const roles = Array.isArray(PHONE_ROLES) ? PHONE_ROLES.filter(Boolean) : [];
  if (!roles.length) return;

  // Keep one or two role tiles in the visible row. Additional roles extend
  // the same row horizontally instead of creating a second line.
  tablist.style.setProperty('--exp-visible-count', String(Math.min(roles.length, 2)));
  tablist.dataset.count = String(roles.length);
  tablist.classList.toggle('is-scrollable', roles.length > 2);
  if (metaEl) {
    metaEl.textContent = `${roles.length} ${roles.length === 1 ? 'ROLE' : 'ROLES'}`;
  }

  tablist.innerHTML = roles
    .map((role, idx) => {
      const chipClass = role.live ? 'status-chip' : 'status-chip status-chip-muted';
      const dotHtml = role.live ? '<i aria-hidden="true"></i>' : '';
      const activeClass = idx === 0 ? ' is-active' : '';
      const liveClass = role.live ? ' is-live' : '';
      return `
        <button
          type="button"
          class="exp-tab spotlight-card${activeClass}${liveClass}"
          id="exp-tab-${idx}"
          role="tab"
          aria-selected="${idx === 0 ? 'true' : 'false'}"
          aria-controls="exp-tabpanel"
          tabindex="${idx === 0 ? '0' : '-1'}"
          data-exp-index="${idx}"
        >
          <span class="exp-tab-top">
            <span class="mono-label">${escapeHtml(role.kicker)}</span>
            <span class="${chipClass}">${dotHtml}${escapeHtml(role.status)}</span>
          </span>
          <span class="exp-tab-main">
            <strong>${escapeHtml(role.company)}</strong>
            <span class="exp-tab-role">${escapeHtml(role.title)}</span>
          </span>
          <span class="exp-tab-foot">
            <span class="mono-meta">${escapeHtml(role.dates)}</span>
            <span class="mono-meta accent-meta">${escapeHtml(role.domain || '')}</span>
          </span>
        </button>
      `;
    })
    .join('');

  const tabs = Array.from(tablist.querySelectorAll('.exp-tab'));
  let activeIdx = 0;

  const selectTab = (nextIdx, moveFocus = false) => {
    const idx = ((nextIdx % roles.length) + roles.length) % roles.length;
    activeIdx = idx;

    tabs.forEach((tab, i) => {
      const selected = i === idx;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });

    panel.setAttribute('aria-labelledby', tabs[idx].id);
    panel.classList.remove('is-swapping');
    panel.classList.toggle('is-live', Boolean(roles[idx].live));
    panel.innerHTML = buildPanelHtml(roles[idx], idx);
    requestAnimationFrame(() => panel.classList.add('is-swapping'));

    if (moveFocus) tabs[idx].focus();
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectTab(idx));
  });

  tablist.addEventListener('keydown', event => {
    let targetIdx = null;
    if (event.key === 'ArrowRight') targetIdx = activeIdx + 1;
    else if (event.key === 'ArrowLeft') targetIdx = activeIdx - 1;
    else if (event.key === 'Home') targetIdx = 0;
    else if (event.key === 'End') targetIdx = roles.length - 1;

    if (targetIdx !== null) {
      event.preventDefault();
      selectTab(targetIdx, true);
    }
  });

  selectTab(0);
}
