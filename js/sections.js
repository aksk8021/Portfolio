/**
 * Loads the page sections before initializing the portfolio interactions.
 * Keep the section order in this list aligned with the navigation and README.
 */
const ASSET_VERSION = '20261220.1';

const SECTION_FILES = [
  'home.html',
  'about.html',
  'experience.html',
  'skills.html',
  'work.html',
  'contact.html'
];

function buildSectionUrl(file) {
  const url = new URL(`../sections/${file}`, import.meta.url);
  url.searchParams.set('v', ASSET_VERSION);
  return url;
}

function renderLoadFailure(mount, failures) {
  mount.setAttribute('aria-busy', 'false');
  mount.innerHTML = '';

  const alert = document.createElement('div');
  alert.className = 'section-load-error';
  alert.setAttribute('role', 'alert');

  const message = document.createElement('p');
  message.textContent = 'The portfolio content could not be fully loaded. Please refresh the page or run it through a local web server.';
  alert.appendChild(message);

  if (failures.length) {
    const details = document.createElement('p');
    const summary = failures
      .map(failure => `${failure.file} (${failure.reason})`)
      .join(', ');
    details.textContent = `Failed section${failures.length === 1 ? '' : 's'}: ${summary}.`;
    alert.appendChild(details);
  }

  mount.appendChild(alert);
}

async function loadSections() {
  const mount = document.getElementById('page-sections');
  if (!mount) throw new Error('Missing #page-sections mount point.');

  const results = await Promise.allSettled(
    SECTION_FILES.map(async (file) => {
      const response = await fetch(buildSectionUrl(file));
      if (!response.ok) {
        const statusError = new Error(`HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`);
        statusError.sectionFile = file;
        throw statusError;
      }
      const html = await response.text();
      if (!html.trim()) {
        const emptyError = new Error('Empty response');
        emptyError.sectionFile = file;
        throw emptyError;
      }
      return { file, html };
    })
  );

  const failures = [];
  const loaded = [];
  results.forEach((result, index) => {
    const file = SECTION_FILES[index];
    if (result.status === 'fulfilled') {
      loaded.push(result.value.html);
    } else {
      const reason = result.reason instanceof Error
        ? result.reason.message
        : String(result.reason || 'Unknown error');
      failures.push({ file, reason });
    }
  });

  if (failures.length || loaded.length !== SECTION_FILES.length) {
    const error = new Error(`Unable to load ${failures.length} section(s): ${failures.map(f => `${f.file} [${f.reason}]`).join(', ')}`);
    error.sectionFailures = failures;
    throw error;
  }

  mount.innerHTML = loaded.join('\n');
  mount.removeAttribute('aria-busy');

  // Initialize only after all section markup exists in the document.
  await import('./main.js');
}

loadSections().catch((error) => {
  console.error('Portfolio sections could not be loaded.', error);
  const mount = document.getElementById('page-sections');
  if (mount) {
    const failures = Array.isArray(error?.sectionFailures) ? error.sectionFailures : [];
    renderLoadFailure(mount, failures);
  }
});
