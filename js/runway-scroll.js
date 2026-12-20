export function initRunwayScroll(scrollEngine) {
  const runway = document.querySelector('#runway-scroll');
  const track = document.querySelector('#runway-track');
  const progress = document.querySelector('#runway-progress');
  const thumb = document.querySelector('#plane-scroll-thumb');
  const planeImg = thumb?.querySelector('img');
  if (!runway || !track || !progress || !thumb) return;

  let dragging = false;
  let rafId = 0;
  let targetRatio = 0;
  let currentRatio = 0;
  let lastTarget = 0;
  let scrollDirection = 'down';
  let bankAngle = 0;

  const getMaxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const render = () => {
    rafId = 0;
    const diff = targetRatio - currentRatio;
    currentRatio += Math.abs(diff) < 0.0004 ? diff : diff * 0.2;

    const trackHeight = track.clientHeight;
    const thumbHeight = thumb.offsetHeight;
    const travel = Math.max(0, trackHeight - thumbHeight);
    const y = Math.max(0, Math.min(travel, currentRatio * travel));

    // Gentle dynamic banking tilt proportional to velocity
    const desiredBank = Math.max(-12, Math.min(12, diff * 180));
    bankAngle += (desiredBank - bankAngle) * 0.25;

    thumb.style.transform = `translate3d(-50%, ${y.toFixed(2)}px, 0)`;
    if (planeImg) {
      const baseAngle = scrollDirection === 'up' ? 0 : 180;
      planeImg.style.transform = `rotate(${(baseAngle + bankAngle).toFixed(1)}deg)`;
    }
    thumb.classList.toggle('is-active-glide', Math.abs(diff) > 0.003 || dragging);

    progress.style.transform = `translateX(-50%) scaleY(${currentRatio.toFixed(4)})`;
    runway.setAttribute('aria-valuenow', String(Math.round(targetRatio * 100)));

    if (Math.abs(diff) > 0.0004 || Math.abs(bankAngle) > 0.15) {
      rafId = requestAnimationFrame(render);
    }
  };

  const schedule = ratio => {
    if (ratio < lastTarget - 0.0002) scrollDirection = 'up';
    else if (ratio > lastTarget + 0.0002) scrollDirection = 'down';
    lastTarget = ratio;
    targetRatio = Math.max(0, Math.min(1, ratio));
    if (!rafId) rafId = requestAnimationFrame(render);
  };

  const scrollFromPointer = clientY => {
    const rect = track.getBoundingClientRect();
    const travel = Math.max(1, rect.height - thumb.offsetHeight);
    const localY = Math.max(0, Math.min(travel, clientY - rect.top - thumb.offsetHeight / 2));
    const ratio = localY / travel;
    scrollEngine?.cancelScroll?.();
    window.scrollTo({ top: ratio * getMaxScroll(), behavior: 'auto' });
    schedule(ratio);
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
    scrollEngine.subscribeScroll(({ ratio }) => schedule(ratio));
  } else {
    window.addEventListener('scroll', () => {
      const max = getMaxScroll();
      schedule(max > 0 ? window.scrollY / max : 0);
    }, { passive: true });
  }

  window.addEventListener('resize', () => {
    const max = getMaxScroll();
    schedule(max > 0 ? window.scrollY / max : 0);
  }, { passive: true });

  const initialMax = getMaxScroll();
  currentRatio = initialMax > 0 ? window.scrollY / initialMax : 0;
  schedule(currentRatio);
}
