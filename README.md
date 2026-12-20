# Ankit Kumar Singh — Portfolio

A responsive, full-viewport personal portfolio built with HTML, CSS, and vanilla JavaScript ES modules. It keeps a single continuous scrolling experience while storing each major page section in its own HTML fragment for easier editing. No framework or build step is required.

## Pages

| Index | Section | ID | Source |
| --- | --- | --- | --- |
| `00` | **Intro** | `#home` | `sections/home.html` |
| `01` | **About** | `#about` | `sections/about.html` |
| `02` | **Experience** | `#experience` | `sections/experience.html` |
| `03` | **Technical Skills** | `#skills` | `sections/skills.html` |
| `04` | **Projects** | `#work` | `sections/work.html` |
| `05` | **Contact** | `#contact` | `sections/contact.html` |

## Key Features

- **Single-page experience:** The fragments are loaded into `index.html` in the original order, preserving in-page navigation, smooth scrolling, animations, and shared layout.
- **Separate section markup:** Each major section has its own HTML file under `sections/`; edit the relevant file without navigating a large monolithic `index.html`.
- **Interactive foldable Android phone:** Fold/unfold controls, role list, education tabs, and a scrollable scrapbook profile.
- **Experience and achievements:** Experience tabs are driven by configuration in `js/config/experience.js`.
- **Projects timeline:** Vertically scrollable project list with direct repository links where available.
- **Theme and responsive UI:** Dark/light theme, responsive layouts, keyboard-accessible controls, and reduced-motion support.
- **Configuration modules:** Identity, experience, about, and contact settings live under `js/config/`.

## Project Structure

```text
Portfolio/
├── index.html                 # Shared document shell, header, navigation and scroll controls
├── sections/
│   ├── home.html              # Intro and interactive phone showcase
│   ├── about.html             # About and scrapbook profile
│   ├── experience.html        # Professional experience and achievements
│   ├── skills.html            # Technical skills
│   ├── work.html              # Projects
│   └── contact.html           # Contact form and footer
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
│   │   ├── site.js            # Identity, social links, profile image and section labels
│   │   ├── experience.js      # Experience tabs, contributions and achievements
│   │   ├── about.js           # Education, scrapbook profile and pet photos
│   │   └── contact.js         # Resume URL and Formspree endpoint
│   ├── config.js              # Compatibility barrel
│   ├── sections.js            # Loads HTML fragments before application initialization
│   ├── main.js                # Initializes the portfolio after fragments are mounted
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

## Managing the HTML Sections

- Edit the Intro content in `sections/home.html`.
- Edit About content in `sections/about.html`.
- Edit work history and achievements layout in `sections/experience.html`.
- Edit technical skills in `sections/skills.html`.
- Edit project cards in `sections/work.html`.
- Edit contact form and footer markup in `sections/contact.html`.
- Keep each section's existing root ID (`home`, `about`, `experience`, `skills`, `work`, `contact`) unchanged unless you also update navigation, scroll controls, and configuration.

The section loader in `js/sections.js` loads all six fragments in a fixed order and only then imports `js/main.js`. This ordering is important: the application scripts query and initialize elements inside the sections, so they must run after the fragments have been inserted.

## Configuration

**Edit the page-specific files under `js/config/`.** The root `js/config.js` file is a compatibility barrel and is not the primary place for site configuration.

| File | What to update |
| --- | --- |
| `js/config/site.js` | `SITE_PROFILE` (name, initials, role, location, email, social URLs, profile image) and `SITE_SECTIONS` (canonical section labels, codes, and indices). |
| `js/config/experience.js` | `PHONE_ROLES`, which powers the phone role list and desktop Experience tabs, including achievements. |
| `js/config/about.js` | `PHONE_EDUCATION`, `PET_PHOTOS`, and `SCRAPBOOK_PROFILE`. |
| `js/config/contact.js` | `PORTFOLIO_CONFIG`, including `resumeUrl` and `formspreeEndpoint`. |

### Configuration notes

- Update `SITE_SECTIONS` when changing canonical page labels or navigation metadata.
- Keep the core `PHONE_ROLES` fields (`kicker`, `status`, `live`, `company`, `title`, `summary`, `dates`, `domain`) present for each role. Optional fields include contributions and achievements.
- Keep public Google Drive assets shared for visitor access. Never commit account credentials, private API tokens, or private documents.

## Run Locally

Because the portfolio loads HTML fragments with `fetch()` and uses JavaScript ES modules, serve it over HTTP rather than opening `index.html` directly.

```bash
python -m http.server 8000
```

On Windows, you can also use the VS Code Live Server extension or another static HTTP server. Open `http://localhost:8000`.

## Notes

- **Theme persistence:** Saved in `localStorage` under `portfolio-theme`; first visit follows the OS color-scheme preference.
- **Scrolling:** Desktop viewports use smooth section-to-section paging where supported. Scrollable nested panes retain their own scroll behavior.
- **Contact form:** Configure `formspreeEndpoint` in `js/config/contact.js`. Client-side validation is a usability layer, not a substitute for server-side spam filtering or rate limiting.
- **Icons:** UI icons load from Lucide, while selected brand marks are inline SVGs.
- **Deployment:** Publish the repository root as the static site root and retain the `sections/`, `js/`, `css/`, and `assets/` directories.
