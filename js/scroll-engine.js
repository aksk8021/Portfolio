export function initScrollEngine({ onActiveSectionChange } = {}) {
  const root = document.documentElement;
  const body = document.body;
  const progressBar = document.querySelector('#top-progress-bar');
  const sections = Array.from(document.querySelectorAll('.page-section'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new Set();

  let activeIndex = 0;
  let activeId = sections[0]?.id || 'home';
  let pagedMode = false;
  let animating = false;
  let rafScroll = 0;
  let rafVisual = 0;
  let visualRatio = 0;

  // Wheel gesture state (prevents trackpad inertia from skipping multiple pages)
  let wheelLockUntil = 0;
  let wheelAccumulator = 0;
  let wheelResetTimer = 0;
  let lastAbsDelta = 0;
  let lastWheelTime = 0;

  const getMaxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const measureIntrinsicContentHeight = content => {
    if (!content) return 0;
    const children = Array.from(content.children);
    if (!children.length) return 0;
    const style = getComputedStyle(content);
    const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
    const rects = children.map(el => el.getBoundingClientRect());
    const minTop = Math.min(...rects.map(r => r.top));
    const maxBottom = Math.max(...rects.map(r => r.bottom));
    return Math.max(0, maxBottom - minTop) + padY;
  };

  const sectionFitsViewport = () => {
    const vh = window.innerHeight;
    const header = document.querySelector('.site-header');
    const headerH = header ? header.offsetHeight : 68;
    return sections.every(section => {
      const content = section.querySelector('.page-content');
      const footer = section.querySelector('.site-footer, .page-bottomline');
      if (!content) return true;
      const needed = headerH + measureIntrinsicContentHeight(content) + (footer ? footer.offsetHeight : 0);
      return needed <= vh + 8;
    });
  };

  const evaluatePagedMode = () => {
    const isDesktop = window.innerWidth >= 941 && window.innerHeight >= 600;
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const next = isDesktop && !isTouchOnly && !reducedMotion.matches && sectionFitsViewport();
    pagedMode = next;
    body.classList.toggle('is-paged', pagedMode);
    if (!pagedMode) root.classList.remove('is-gliding');
  };

  const getClosestSectionIndex = (scrollY = window.scrollY) => {
    const probe = scrollY + window.innerHeight * 0.42;
    let bestIdx = 0;
    let bestDist = Infinity;
    sections.forEach((sec, idx) => {
      const center = sec.offsetTop + sec.offsetHeight * 0.5;
      const dist = Math.abs(probe - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  };

  const emitActive = idx => {
    const clamped = Math.max(0, Math.min(sections.length - 1, idx));
    const id = sections[clamped]?.id || 'home';
    activeIndex = clamped;
    if (id !== activeId) {
      activeId = id;
      onActiveSectionChange?.(id, clamped);
    }
  };

  const cancelScroll = () => {
    if (rafScroll) {
      cancelAnimationFrame(rafScroll);
      rafScroll = 0;
    }
    if (animating) {
      animating = false;
      root.classList.remove('is-gliding');
    }
  };

  // Water-like silky deceleration curve
  const waterEase = t => 1 - Math.pow(1 - t, 4);

  const scrollToY = (targetY, duration = 860, onComplete) => {
    const maxScroll = getMaxScroll();
    const clampedTarget = Math.max(0, Math.min(maxScroll, targetY));

    if (reducedMotion.matches || duration <= 0) {
      cancelScroll();
      window.scrollTo({ top: clampedTarget, behavior: 'auto' });
      onComplete?.();
      return;
    }

    cancelScroll();
    const startY = window.scrollY;
    const distance = clampedTarget - startY;
    if (Math.abs(distance) < 1) {
      window.scrollTo({ top: clampedTarget, behavior: 'auto' });
      onComplete?.();
      return;
    }

    animating = true;
    root.classList.add('is-gliding');
    const startTime = performance.now();

    const step = now => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = waterEase(progress);
      window.scrollTo({ top: startY + distance * eased, behavior: 'auto' });

      if (progress < 1 && animating) {
        rafScroll = requestAnimationFrame(step);
      } else {
        rafScroll = 0;
        animating = false;
        root.classList.remove('is-gliding');
        onComplete?.();
      }
    };

    rafScroll = requestAnimationFrame(step);
  };

  const scrollToIndex = (idx, customDuration) => {
    const clamped = Math.max(0, Math.min(sections.length - 1, idx));
    const target = sections[clamped];
    if (!target) return;
    emitActive(clamped);
    const distance = Math.abs(target.offsetTop - window.scrollY);
    const duration = customDuration ?? Math.min(1100, Math.max(680, 620 + distance * 0.24));
    scrollToY(target.offsetTop, duration);
  };

  const scrollToSection = sectionId => {
    const idx = sections.findIndex(sec => sec.id === sectionId);
    if (idx >= 0) scrollToIndex(idx);
  };

  const snapToNearest = () => {
    if (!pagedMode) return;
    const idx = getClosestSectionIndex(window.scrollY);
    scrollToIndex(idx, 620);
  };

  // Continuous fluid visual loop (parallax, progress bar, staggered reveal state)
  const updateVisuals = () => {
    rafVisual = 0;
    const maxScroll = getMaxScroll();
    const scrollY = window.scrollY;
    const targetRatio = maxScroll > 0 ? Math.max(0, Math.min(1, scrollY / maxScroll)) : 0;

    // Gentle lerp for ultra-smooth background motion
    const delta = targetRatio - visualRatio;
    visualRatio += Math.abs(delta) < 0.0005 ? delta : delta * 0.16;

    root.style.setProperty('--scroll-progress', visualRatio.toFixed(5));
    root.style.setProperty('--grid-y', `${(-visualRatio * 140).toFixed(2)}px`);
    root.style.setProperty('--orb-y', `${(-visualRatio * 220).toFixed(2)}px`);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${visualRatio.toFixed(5)})`;
    }

    const vh = window.innerHeight;
    sections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      // Normalized -1 (below) to 0 (centered) to +1 (above)
      const norm = Math.max(-1.25, Math.min(1.25, -rect.top / Math.max(1, vh)));
      sec.style.setProperty('--section-p', norm.toFixed(4));

      const visibleHeight = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
      const ratioVisible = visibleHeight / Math.max(1, Math.min(rect.height, vh));
      if (ratioVisible > 0.28 || sec.classList.contains('is-entered')) {
        sec.classList.add('is-entered');
      }
      sec.classList.toggle('is-current', ratioVisible > 0.45);
    });

    const closest = getClosestSectionIndex(scrollY);
    emitActive(closest);

    listeners.forEach(fn => fn({ scrollY, maxScroll, ratio: targetRatio, visualRatio, activeIndex, activeId }));

    if (Math.abs(targetRatio - visualRatio) > 0.0005) {
      rafVisual = requestAnimationFrame(updateVisuals);
    }
  };

  const scheduleVisuals = () => {
    if (!rafVisual) rafVisual = requestAnimationFrame(updateVisuals);
  };

  // Mark Hero visible immediately for zero blank flash
  sections[0]?.classList.add('is-entered', 'is-current');

  // Wheel handler for crisp one-page-at-a-time silky glide
  window.addEventListener('wheel', event => {
    if (!pagedMode || event.ctrlKey || event.metaKey) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    const absDelta = Math.abs(event.deltaY);
    if (absDelta < 2) return;

    event.preventDefault();

    const now = performance.now();
    const dt = now - lastWheelTime;
    lastWheelTime = now;

    // Detect fresh flick vs decaying touchpad inertia tail
    const isFreshFlick = dt > 170 || (absDelta > lastAbsDelta * 1.45 && absDelta > 18);
    lastAbsDelta = absDelta;

    if (now < wheelLockUntil && !isFreshFlick) return;

    wheelAccumulator += event.deltaY;
    window.clearTimeout(wheelResetTimer);
    wheelResetTimer = window.setTimeout(() => { wheelAccumulator = 0; }, 140);

    if (Math.abs(wheelAccumulator) >= 24 || (isFreshFlick && absDelta >= 20)) {
      const direction = wheelAccumulator > 0 ? 1 : -1;
      wheelAccumulator = 0;
      wheelLockUntil = now + 720;

      const currentIdx = animating ? activeIndex : getClosestSectionIndex(window.scrollY);
      const nextIdx = Math.max(0, Math.min(sections.length - 1, currentIdx + direction));
      if (nextIdx !== currentIdx) {
        scrollToIndex(nextIdx, 820);
      }
    }
  }, { passive: false });

  // Keyboard navigation one full screen at a time
  window.addEventListener('keydown', event => {
    if (!pagedMode) return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.key === 'ArrowDown' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey && tag !== 'BUTTON' && tag !== 'A')) {
      event.preventDefault();
      scrollToIndex(activeIndex + 1, 780);
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey && tag !== 'BUTTON' && tag !== 'A')) {
      event.preventDefault();
      scrollToIndex(activeIndex - 1, 780);
    } else if (event.key === 'Home' && tag !== 'BUTTON' && tag !== 'A') {
      event.preventDefault();
      scrollToIndex(0, 920);
    } else if (event.key === 'End' && tag !== 'BUTTON' && tag !== 'A') {
      event.preventDefault();
      scrollToIndex(sections.length - 1, 920);
    }
  });

  window.addEventListener('scroll', scheduleVisuals, { passive: true });
  window.addEventListener('resize', () => {
    evaluatePagedMode();
    scheduleVisuals();
  }, { passive: true });

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      evaluatePagedMode();
      scheduleVisuals();
    }).observe(body);
  }

  reducedMotion.addEventListener?.('change', () => {
    evaluatePagedMode();
    scheduleVisuals();
  });

  evaluatePagedMode();
  scheduleVisuals();

  return {
    sections,
    scrollToSection,
    scrollToIndex,
    scrollToY,
    cancelScroll,
    snapToNearest,
    getActiveIndex: () => activeIndex,
    getActiveSectionId: () => activeId,
    isPagedMode: () => pagedMode,
    subscribeScroll: fn => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };
}
