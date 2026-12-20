export function initRunwayScroll(scrollEngine) {
  const runway = document.querySelector('#runway-scroll');
  const track = document.querySelector('#runway-track');
  const progress = document.querySelector('#runway-progress');
  const thumb = document.querySelector('#plane-scroll-thumb');
  const planeImg = thumb?.querySelector('img');
  if (!runway || !track || !progress || !thumb) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let dragging = false;
  let rafId = 0;
  let currentRatio = 0;
  let lastRatio = 0;
  let scrollDirection = 'down';
  let headingAngle = 180;
  let bankAngle = 0;
  let targetBank = 0;
  let lastMoveTime = 0;
  let lastFrameTime = 0;
  let lastAriaValue = -1;
  let glideActive = false;
  let travel = 0;

  const getMaxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const measureTrack = () => {
    travel = Math.max(0, track.clientHeight - thumb.offsetHeight);
  };

  const setGlideActive = active => {
    if (glideActive === active) return;
    glideActive = active;
    thumb.classList.toggle('is-active-glide', active);
  };

  const applyPlaneAngle = () => {
    if (!planeImg) return;
    planeImg.style.transform = `rotate(${(headingAngle + bankAngle).toFixed(2)}deg)`;
  };

  const applyPosition = ratio => {
    const clamped = Math.max(0, Math.min(1, ratio));
    currentRatio = clamped;
    const y = Math.max(0, Math.min(travel, clamped * travel));

    thumb.style.transform = `translate3d(-50%, ${y.toFixed(2)}px, 0)`;
    progress.style.transform = `translateX(-50%) scaleY(${clamped.toFixed(4)})`;

    const pct = Math.round(clamped * 100);
    if (pct !== lastAriaValue) {
      lastAriaValue = pct;
      runway.setAttribute('aria-valuenow', String(pct));
    }
  };

  const stepRotation = now => {
    rafId = 0;
    const dt = lastFrameTime ? Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000)) : 1 / 60;
    lastFrameTime = now;

    if (now - lastMoveTime > 90) {
      targetBank = 0;
    }

    const desiredHeading = scrollDirection === 'up' ? 0 : 180;
    const headingFactor = 1 - Math.exp(-16 * dt);
    const bankFactor = 1 - Math.exp(-14 * dt);

    headingAngle += (desiredHeading - headingAngle) * headingFactor;
    bankAngle += (targetBank - bankAngle) * bankFactor;

    if (Math.abs(desiredHeading - headingAngle) < 0.25) headingAngle = desiredHeading;
    if (Math.abs(targetBank - bankAngle) < 0.15) bankAngle = targetBank;

    applyPlaneAngle();

    const stillMoving = Math.abs(desiredHeading - headingAngle) >= 0.25
      || Math.abs(targetBank - bankAngle) >= 0.15
      || now - lastMoveTime < 110;

    setGlideActive(dragging || stillMoving);

    if (stillMoving) {
      rafId = requestAnimationFrame(stepRotation);
    } else {
      lastFrameTime = 0;
    }
  };

  // Sync thumb 1:1 with page scroll in the same frame; only ease heading/bank separately.
  const syncFromScroll = ratio => {
    const clamped = Math.max(0, Math.min(1, ratio));
    const delta = clamped - lastRatio;
    const moved = Math.abs(delta) >= 0.0001;

    applyPosition(clamped);
    if (!moved) return;

    const now = performance.now();
    const elapsed = lastMoveTime ? Math.min(0.1, Math.max(0.008, (now - lastMoveTime) / 1000)) : 1 / 60;
    lastMoveTime = now;
    lastRatio = clamped;

    // Small hysteresis prevents nose flicker during rubber-band bounces or micro-drift.
    if (delta < -0.0015) scrollDirection = 'up';
    else if (delta > 0.0015) scrollDirection = 'down';

    if (reducedMotion.matches) {
      headingAngle = scrollDirection === 'up' ? 0 : 180;
      bankAngle = 0;
      targetBank = 0;
      applyPlaneAngle();
      setGlideActive(dragging);
      return;
    }

    const speed = delta / elapsed;
    targetBank = Math.max(-8, Math.min(8, speed * 5.5));
    setGlideActive(true);

    if (!rafId) {
      rafId = requestAnimationFrame(stepRotation);
    }
  };

  const scrollFromPointer = clientY => {
    const rect = track.getBoundingClientRect();
    const trackTravel = Math.max(1, rect.height - thumb.offsetHeight);
    const localY = Math.max(0, Math.min(trackTravel, clientY - rect.top - thumb.offsetHeight / 2));
    const ratio = localY / trackTravel;
    scrollEngine?.cancelScroll?.();
    window.scrollTo({ top: ratio * getMaxScroll(), behavior: 'auto' });
    syncFromScroll(ratio);
  };

  track.addEventListener('pointerdown', event => {
    dragging = true;
    runway.classList.add('is-dragging');
    track.setPointerCapture(event.pointerId);
    scrollFromPointer(event.clientY);
    event.preventDefault();
  });

  track.addEventListener('pointermove', event => {
    if (dragging) scrollFromPointer(event.clientY);
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    runway.classList.remove('is-dragging');
    setGlideActive(Boolean(rafId));
    scrollEngine?.snapToNearest?.();
  };

  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  runway.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'PageDown') {
      event.preventDefault();
      if (scrollEngine?.isPagedMode()) scrollEngine.scrollToIndex(scrollEngine.getActiveIndex() + 1);
      else window.scrollBy({ top: Math.max(120, window.innerHeight * 0.2), behavior: 'smooth' });
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      if (scrollEngine?.isPagedMode()) scrollEngine.scrollToIndex(scrollEngine.getActiveIndex() - 1);
      else window.scrollBy({ top: -Math.max(120, window.innerHeight * 0.2), behavior: 'smooth' });
    } else if (event.key === 'Home') {
      event.preventDefault();
      scrollEngine?.scrollToIndex?.(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      scrollEngine?.scrollToIndex?.((scrollEngine.sections?.length || 1) - 1);
    }
  });

  if (scrollEngine?.subscribeScroll) {
    scrollEngine.subscribeScroll(({ ratio }) => syncFromScroll(ratio));
  } else {
    window.addEventListener('scroll', () => {
      const max = getMaxScroll();
      syncFromScroll(max > 0 ? window.scrollY / max : 0);
    }, { passive: true });
  }

  const handleResize = () => {
    measureTrack();
    const max = getMaxScroll();
    applyPosition(max > 0 ? window.scrollY / max : 0);
  };

  window.addEventListener('resize', handleResize, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(handleResize).observe(track);
  }

  measureTrack();
  const initialMax = getMaxScroll();
  const initialRatio = initialMax > 0 ? window.scrollY / initialMax : 0;
  lastRatio = initialRatio;
  applyPosition(initialRatio);
  applyPlaneAngle();
}
