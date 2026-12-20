/**
 * Loads the page sections before initializing the portfolio interactions.
 * Keep the section order in this list aligned with the navigation and README.
 */
const SECTION_FILES = [
  'home.html',
  'about.html',
  'experience.html',
  'skills.html',
  'work.html',
  'contact.html'
];

async function loadSections() {
  const mount = document.getElementById('page-sections');
  if (!mount) throw new Error('Missing #page-sections mount point.');

  const responses = await Promise.all(
    SECTION_FILES.map(async (file) => {
      const response = await fetch(new URL(`../sections/${file}`, import.meta.url));
      if (!response.ok) {
        throw new Error(`Unable to load sections/${file}: HTTP ${response.status}`);
      }
      return response.text();
    })
  );

  mount.innerHTML = responses.join('\n');
  mount.removeAttribute('aria-busy');

  // Initialize only after all section markup exists in the document.
  await import('./main.js');
}

loadSections().catch((error) => {
  console.error('Portfolio sections could not be loaded.', error);
  const mount = document.getElementById('page-sections');
  if (mount) {
    mount.removeAttribute('aria-busy');
    mount.innerHTML = '<p class="section-load-error" role="alert">The portfolio content could not be loaded. Please refresh the page or run it through a local web server.</p>';
  }
});
