export function initScrollEngine({ onActiveSectionChange } = {}) {
  const root = document.documentElement;
  const body = document.body;
  const progressBar = document.querySelector('#top-progress-bar');
  const ambientGrid = document.querySelector('.ambient-grid');
  const ambientOrb3 = document.querySelector('.orb-3');
  const sections = Array.from(document.querySelectorAll('.page-section'));
  const watermarks = sections.map(sec => sec.querySelector('.section-watermark'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new Set();

  let activeIndex = 0;
  let activeId = sections[0]?.id || 'home';
  let pagedMode = false;
  let animating = false;
  let pendingResizeCheck = false;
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

  const flushPendingResizeCheck = () => {
    if (!pendingResizeCheck) return;
    pendingResizeCheck = false;
    evaluatePagedMode();
    scheduleVisuals();
  };

  const cancelScroll = (runPendingResize = true) => {
    if (rafScroll) {
      cancelAnimationFrame(rafScroll);
      rafScroll = 0;
    }
    if (animating) {
      animating = false;
      root.classList.remove('is-gliding');
    }
    if (runPendingResize) flushPendingResizeCheck();
  };

  // Water-like silky deceleration curve
  const waterEase = t => 1 - Math.pow(1 - t, 4);

  const scrollToY = (targetY, duration = 860, onComplete) => {
    const maxScroll = getMaxScroll();
    const clampedTarget = Math.max(0, Math.min(maxScroll, targetY));

    if (reducedMotion.matches || duration <= 0) {
      cancelScroll(false);
      window.scrollTo({ top: clampedTarget, behavior: 'auto' });
      flushPendingResizeCheck();
      scheduleVisuals();
      onComplete?.();
      return;
    }

    cancelScroll(false);
    const startY = window.scrollY;
    const distance = clampedTarget - startY;
    if (Math.abs(distance) < 1) {
      window.scrollTo({ top: clampedTarget, behavior: 'auto' });
      flushPendingResizeCheck();
      scheduleVisuals();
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
        flushPendingResizeCheck();
        scheduleVisuals();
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

  // Continuous compositor-only visual loop (zero :root style recalc, reads batched before writes)
  const updateVisuals = () => {
    rafVisual = 0;

    // 1. Batch all DOM reads first
    const maxScroll = getMaxScroll();
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const targetRatio = maxScroll > 0 ? Math.max(0, Math.min(1, scrollY / maxScroll)) : 0;
    const sectionMetrics = sections.map(sec => {
      const rect = sec.getBoundingClientRect();
      return {
        top: rect.top,
        bottom: rect.bottom,
        height: rect.height
      };
    });

    // Gentle lerp for silky background motion
    const delta = targetRatio - visualRatio;
    visualRatio += Math.abs(delta) < 0.0008 ? delta : delta * 0.22;

    // 2. Batch all DOM writes second (compositor transforms directly on target nodes)
    if (ambientGrid) {
      ambientGrid.style.transform = `translate3d(0, ${(-visualRatio * 120).toFixed(1)}px, 0)`;
    }
    if (ambientOrb3) {
      ambientOrb3.style.transform = `translate3d(0, ${(-visualRatio * 180).toFixed(1)}px, 0)`;
    }
    if (progressBar) {
      progressBar.style.transform = `scaleX(${visualRatio.toFixed(4)})`;
    }

    sections.forEach((sec, idx) => {
      const m = sectionMetrics[idx];
      const norm = Math.max(-1.25, Math.min(1.25, -m.top / Math.max(1, vh)));
      const wm = watermarks[idx];
      if (wm) {
        wm.style.transform = `translate3d(0, ${(norm * -44).toFixed(1)}px, 0)`;
      }

      const visibleHeight = Math.min(m.bottom, vh) - Math.max(m.top, 0);
      const ratioVisible = visibleHeight / Math.max(1, Math.min(m.height, vh));
      if (ratioVisible > 0.28 && !sec.classList.contains('is-entered')) {
        sec.classList.add('is-entered');
      }
      const shouldBeCurrent = ratioVisible > 0.45;
      if (sec.classList.contains('is-current') !== shouldBeCurrent) {
        sec.classList.toggle('is-current', shouldBeCurrent);
      }
    });

    const closest = getClosestSectionIndex(scrollY);
    emitActive(closest);

    listeners.forEach(fn => fn({ scrollY, maxScroll, ratio: targetRatio, visualRatio, activeIndex, activeId }));

    if (Math.abs(targetRatio - visualRatio) > 0.0008) {
      rafVisual = requestAnimationFrame(updateVisuals);
    }
  };

  const scheduleVisuals = () => {
    if (!rafVisual) rafVisual = requestAnimationFrame(updateVisuals);
  };

  // Mark Hero visible immediately for zero blank flash
  sections[0]?.classList.add('is-entered', 'is-current');

  // Let nested scrollable regions consume wheel input before page snapping.
  const canScrollWithinTarget = (target, deltaY) => {
    let node = target instanceof Element ? target : target?.parentElement;
    while (node && node !== body && node !== root) {
      const style = getComputedStyle(node);
      const canOverflow = /(auto|scroll|overlay)/.test(style.overflowY)
        && node.scrollHeight > node.clientHeight + 1;
      if (canOverflow) {
        const atTop = node.scrollTop <= 0;
        const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
        if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true;
      }
      node = node.parentElement;
    }
    return false;
  };

  // Wheel handler for crisp one-page-at-a-time silky glide.
  // Native nested scrolling takes priority; page snapping resumes at its edges.
  window.addEventListener('wheel', event => {
    if (!pagedMode || event.ctrlKey || event.metaKey) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    const absDelta = Math.abs(event.deltaY);
    if (absDelta < 2 || canScrollWithinTarget(event.target, event.deltaY)) return;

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
  let resizeTimer = 0;
  const scheduleResizeCheck = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (animating) {
        pendingResizeCheck = true;
        return;
      }
      pendingResizeCheck = false;
      evaluatePagedMode();
      scheduleVisuals();
    }, 180);
  };
  window.addEventListener('resize', scheduleResizeCheck, { passive: true });

  if ('ResizeObserver' in window) {
    new ResizeObserver(scheduleResizeCheck).observe(body);
  }

  reducedMotion.addEventListener?.('change', () => {
    if (reducedMotion.matches && animating) cancelScroll(false);
    pendingResizeCheck = false;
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
