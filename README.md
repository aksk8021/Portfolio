# Ankit Kumar Singh — Portfolio

A responsive, full-viewport personal portfolio built with HTML, CSS, and vanilla JavaScript ES modules (no build step or framework required). Features a unified design language across all six full-screen pages, a dark/light theme switcher, an interactive book-foldable Android phone showcase, a vintage scrapbook profile, dynamic experience tabs, and an extreme-right airplane runway scrollbar.

## Pages

| Index | Section | ID | Highlights |
| --- | --- | --- | --- |
| `00` | **Intro** | `#home` | Rotating headline, bio, CTAs, social links, and an interactive book-foldable Android phone showcase. |
| `01` | **About** | `#about` | Personal story, profile facts, and scrapbook-inspired content. |
| `02` | **Experience** | `#experience` | Dynamic multi-tab / multi-pane layout synced with `PHONE_ROLES`, with live/completed indicators and contribution cards. |
| `03` | **Technical Skills** | `#skills` | Four engineering capability cards covering Android/platform, Telecom/connectivity, AI/applied engineering, and quality/delivery. |
| `04` | **Projects** | `#work` | Vertically scrollable project timeline, led by Near-Duplicate Web Document Detection and RAG Sandbox. |
| `05` | **Contact** | `#contact` | Availability status, direct email, social links, topic selector, and Formspree message form. |

## Key Features

- **Unified Visual System:** Orbital SVG background arcs, pill eyebrows, gradient accent headlines, frosted glass cards, pointer spotlight hover glow, and staggered animated accent rails.
- **Interactive Foldable Android Phone (`#home`):** Fold/unfold controls, role list driven by `PHONE_ROLES`, education tabs, and a vertically scrollable scrapbook profile.
- **Smooth Paged Scrolling & Runway Scrollbar:** Full-screen paging when sections fit the viewport, scroll isolation inside nested scrollable panes, and a fixed right-edge airplane runway indicator.
- **Page-focused Configuration:** Site identity, experience, about content, and contact settings live in separate ES modules under `js/config/`. See the configuration guide below.
- **Responsive & Accessible:** Responsive layouts, keyboard-accessible controls, ARIA labels, and `prefers-reduced-motion` safeguards.

## Project Structure

```text
portfolio-v2/
├── index.html
├── assets/
│   └── icons/
│       └── airplane.svg
├── css/
│   ├── themes.css
│   ├── style.css
│   ├── scrapbook.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── config/
│   │   ├── site.js             # Identity, social links, profile image, section labels
│   │   ├── experience.js       # PHONE_ROLES for experience tabs and phone screen
│   │   ├── about.js            # Education, scrapbook profile, and pet photos
│   │   └── contact.js          # Resume URL and Formspree endpoint
│   ├── config.js               # Compatibility barrel re-exporting the modules above
│   ├── main.js
│   ├── theme.js
│   ├── navigation.js
│   ├── scroll-engine.js
│   ├── runway-scroll.js
│   ├── dynamic-headline.js
│   ├── phone-showcase.js
│   ├── experience-tabs.js
│   └── contact.js
├── .gitignore
└── README.md
```

## Configuration

**Edit the page-specific files under `js/config/`.** The root `js/config.js` file is now only a compatibility barrel that re-exports the modules; it does not contain editable site configuration.

| File | What to update |
| --- | --- |
| `js/config/site.js` | `SITE_PROFILE` (name, initials, role, location, email, social URLs, profile image) and `SITE_SECTIONS` (canonical section labels, codes, and indices). |
| `js/config/experience.js` | `PHONE_ROLES`, which powers both Phone Screen 1 and the `#experience` tabs. Each role includes its company, title, summary, dates, domain, and optional detailed contributions. Add or remove role objects here. |
| `js/config/about.js` | `PHONE_EDUCATION`, `PET_PHOTOS`, and `SCRAPBOOK_PROFILE` content for the phone education tabs and scrapbook profile. |
| `js/config/contact.js` | `PORTFOLIO_CONFIG`, including `resumeUrl` and `formspreeEndpoint`. It imports `SITE_PROFILE` from `site.js` so shared identity data is not duplicated. |

### Configuration notes

- Update `SITE_SECTIONS` when changing canonical page labels or navigation metadata; the values are reused by navigation, section labels, scroll cues, and accessibility text.
- `PHONE_ROLES` drives both the phone role list and the desktop Experience tabs. Keep the core fields (`kicker`, `status`, `live`, `company`, `title`, `summary`, `dates`, `domain`) present for each role. Optional fields include `companyLabel`, `focus`, `detailSummary`, `contributions` (an array of `{ label, text }`), and `footnote`.
- `PHONE_EDUCATION` stores the B.Tech / 12th / 10th entries. `PET_PHOTOS` is an array of `{ id, imageUrl, alt, caption }` objects.
- Keep public Google Drive assets shared for visitor access (typically **Anyone with the link → Viewer**). Never commit account credentials, private API tokens, or private documents.

## Run Locally

Because this site uses JavaScript ES modules, serve it over HTTP rather than opening `index.html` directly:

```bash
python -m http.server 8000
```

Or on Windows, use a local static server extension (such as VS Code Live Server) or another static HTTP server. Then open `http://localhost:8000`.

## Notes

- **Theme persistence:** Saved in `localStorage` under `portfolio-theme`; first visit follows the OS color-scheme preference.
- **Rotating headline:** Edit `HEADLINE_PHRASES` or the interval in `js/dynamic-headline.js`; animation pauses when `prefers-reduced-motion: reduce` is enabled.
- **Scrolling:** Desktop viewports use smooth section-to-section paging where supported. Wheel gestures inside scrollable nested panes stay isolated from outer page scrolling.
- **Contact form:** Configure `formspreeEndpoint` in `js/config/contact.js`. Client-side validation is a usability layer, not a substitute for server-side spam filtering or rate limiting; configure those protections with the form provider.
- **Icons:** UI icons load from Lucide, while selected brand marks are inline SVGs.
