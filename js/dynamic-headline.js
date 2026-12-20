const HEADLINE_PHRASES = [
  'Creating impact.',
  'Building what matters.',
  'Connecting people.',
  'Improving everyday life.'
];

export function initDynamicHeadline() {
  const headline = document.getElementById('dynamic-headline');
  if (!headline) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  let headlineIndex = 0;

  window.setInterval(() => {
    headline.classList.add('headline-exit');

    window.setTimeout(() => {
      headlineIndex = (headlineIndex + 1) % HEADLINE_PHRASES.length;
      headline.textContent = HEADLINE_PHRASES[headlineIndex];

      headline.classList.remove('headline-exit');
      headline.classList.add('headline-enter');

      // Force a frame before removing .headline-enter so the entrance transition plays cleanly
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          headline.classList.remove('headline-enter');
        });
      });
    }, 300);
  }, 4000);
}
