# Ankit Kumar Singh — Portfolio

A responsive, full-viewport personal portfolio built with HTML, CSS, and vanilla JavaScript ES modules (no build step or framework required). Features a unified design language across all six full-screen pages, a dark/light theme switcher, an interactive book-foldable Android phone showcase, a vintage scrapbook profile, dynamic experience tabs, and an extreme-right airplane runway scrollbar.

## Pages

| Index | Section | ID | Highlights |
| --- | --- | --- | --- |
| `00` | **Intro** | `#home` | Rotating headline, bio, CTAs, social links, and an interactive book-foldable Android phone showcase (defaults to folded; unfolds to reveal the scrapbook profile pane). |
| `01` | **About** | `#about` | Personal story, `MY DEFAULT MODE` frosted note, and three fact cards (`ACADEMICS`, `ON THE FIELD`, `OFF THE CLOCK`) with staggered animated accent rails. |
| `02` | **Experience** | `#experience` | Dynamic multi-tab / multi-pane layout synced with `PHONE_ROLES` (2 entries render 2 tabs, 3 render 3, etc.), keyboard-accessible with live/completed indicators and contribution cards. |
| `03` | **Technical Skills** | `#skills` | Three frosted domain cards (`Android & Platform`, `Engineering Practices`, `Backend & Tooling`) with count pills, animated rails, and rounded skill tags. |
| `04` | **Projects** | `#work` | Three project rows (`Sketch to Image`, `Advanced Calling Platform`, `Near-Duplicate Web Document Detection`) with boxed index badges, animated rails, and repository links. |
| `05` | **Contact** | `#contact` | Availability status pill, direct email card with one-click copy (with clipboard fallback), inline SVG social cards (`LinkedIn`, `GitHub`, `LeetCode`), Formspree message composer with optional topic chips and live character counter, and an integrated slim footer. |

## Key Features

- **Unified Visual System:** Orbital SVG background arcs, pill eyebrows, gradient accent headlines, frosted glass cards, pointer spotlight hover glow, and staggered animated `.about-accent-rail` strips across all six sections.
- **Interactive Foldable Android Phone (`#home`):**
  - **Fold / Unfold Toggle:** Starts folded on desktop so hero text fills the extra space; unfolding reveals two equal-height panes separated by a machined center hinge. On narrow screens, an `App` / `About` switch toggles the cover view.
  - **Left Pane (`App`):** Three tap/keyboard-cycled screens with `focus-pulse` touch feedback — (1) dynamic `PHONE_ROLES` list with automatic scrolling when content overflows, (2) independently scrollable 4-domain `ENGINEERING EXPERTISE` stack, and (3) consolidated Education card with keyboard-accessible `B.Tech` / `12th` / `10th` tabs.
  - **Right Pane (`About`):** Single-pane vertically scrollable Vintage Scrapbook Profile with torn-paper CSS accents, uncropped `2:3` portrait photo, hand-drawn `"BUSY DOING NOTHING"` SVG sticker, `About Me` & `Interests & Hobbies`, full-width lined-notebook quote card with SVG paperclip, `SOMETHING OF MY OWN` section, and an interactive stacked Polaroid pet photo carousel (`PET_PHOTOS`).
- **Smooth Paged Scrolling & Runway Scrollbar:** Full-screen `100svh` paging when sections fit the viewport, wheel-scroll isolation inside scrollable phone panes, and a fixed right-edge airplane runway indicator supporting drag, waypoint dot jumps, tooltips, and keyboard navigation.
- **Single Source of Truth:** Identity, social URLs, profile photo URL, section labels, roles, education, pet photos, and scrapbook content are all managed from `js/config.js`.
- **Responsive & Accessible:** Adapts cleanly across widescreen desktops, compact laptops (`1280×720`), zoomed-in viewports (keeping the phone side-by-side with the bio down to `941px`), tablets, and mobile (`390×844`). Includes keyboard navigation for tabs/screens/runway, ARIA labels, and `prefers-reduced-motion` safeguards.

## Project Structure

```text
portfolio-v2/
├── index.html                  # Semantic 6-page markup, SVGs, and data-* bindings
├── assets/
│   └── icons/
│       └── airplane.svg        # Runway scrollbar airplane icon
├── css/
│   ├── themes.css              # Dark and light theme color tokens
│   ├── style.css               # Core layout, toolbar, foldable phone, and section styles
│   ├── scrapbook.css           # Vintage scrapbook profile, paper grain, Polaroid stack, print styles
│   ├── animations.css          # Transitions, keyframes, dynamic headline, reduced-motion rules
│   └── responsive.css          # Compact laptop, zoomed-in, tablet, and mobile breakpoints
├── js/
│   ├── config.js               # Single source of truth for profile, sections, roles, media & Formspree
│   ├── main.js                 # App bootstrap, data-site-* / data-section-* / asset bindings, spotlight
│   ├── theme.js                # Dark/light theme toggle & localStorage persistence
│   ├── navigation.js           # Glass toolbar, active indicator, telemetry readout, smooth links
│   ├── scroll-engine.js        # Smooth 100svh paged gliding & scroll progress tracking
│   ├── runway-scroll.js        # Extreme-right airplane thumb, banking rotation, dragging & keys
│   ├── dynamic-headline.js     # Rotating hero headline phrases (4s interval)
│   ├── phone-showcase.js       # Foldable device controls, role list, edu tabs, scrapbook & pet stack
│   ├── experience-tabs.js      # Dynamic #experience multi-tab / panel renderer (from PHONE_ROLES)
│   └── contact.js              # Copy-email button with fallback, topic chips, char counter, Formspree
├── .gitignore                  # Excludes local PDFs and generated artifacts
└── README.md
```

## Configuration (`js/config.js`)

Edit `js/config.js` to update content across the entire site from one place:

- **`SITE_PROFILE`:** `fullName`, `initials`, `shortRole`, `location`, `email`, `linkedinUrl`, `githubUrl`, `leetcodeUrl`, and `profileImageUrl` (a single Google Drive share link automatically converted to a thumbnail URL for every `[data-profile-image]`).
- **`SITE_SECTIONS`:** Canonical labels, codes, and indices (`Intro`, `About`, `Experience`, `Technical Skills`, `Projects`, `Contact`). Automatically syncs header nav links, header telemetry, runway dot tooltips & ARIA labels, section `data-page-label` values, eyebrows, bottomlines, scroll cues, and the Phone Screen 2 action link.
- **`PHONE_ROLES`:** Powers **both** Phone Screen 1 and the `#experience` multi-tab layout.
  - Core fields used in both places: `kicker`, `status`, `live`, `company`, `title`, `summary`, `dates`, `domain`.
  - Optional rich fields used in `#experience`: `companyLabel`, `focus`, `detailSummary`, `contributions` (`[{ label, text }]`), `footnote`.
  - Adding or removing entries automatically adjusts the phone RecyclerView and the number of tabs in `#experience`.
- **`PHONE_EDUCATION`:** Entries for the consolidated `B.Tech` / `12th` / `10th` tabs in Phone Screen 3.
- **`PET_PHOTOS`:** Array of `{ id, imageUrl, alt, caption }` entries for the interactive Polaroid stack in the scrapbook profile.
- **`SCRAPBOOK_PROFILE`:** Text content for the vintage scrapbook pane (intro, stats, bio, interests, quote, extra section, pets label).
- **`PORTFOLIO_CONFIG`:** Inherits `SITE_PROFILE` and stores `resumeUrl` (applied to every `[data-resume-link]`) and `formspreeEndpoint` (e.g. `https://formspree.io/f/your-form-id`).

### External asset checklist

- Share both Google Drive files (profile photo and resume) so intended visitors can view them (typically **Anyone with the link → Viewer** for a public portfolio).
- Never commit Gmail credentials, private API tokens, or resume PDFs to the repository (`.gitignore` excludes PDF files as an extra safeguard).

## Run Locally

Because this site uses JavaScript ES modules, serve it over HTTP rather than opening `index.html` directly:

```bash
python -m http.server 8000
```

Or on Windows PowerShell with no Python/Node installed, you can use any local static server extension (e.g. VS Code Live Server) or `System.Net.HttpListener`. Then open `http://localhost:8000`.

## Notes

- **Theme persistence:** Saved in `localStorage` under `portfolio-theme`; first visit follows the OS color-scheme preference.
- **Rotating headline:** Edit `HEADLINE_PHRASES` or the `4000ms` interval in `js/dynamic-headline.js`; automatically paused when `prefers-reduced-motion: reduce` is enabled.
- **Scrolling:** On desktop viewports where every section fits within `100svh`, `body.is-paged` enables smooth section-to-section gliding. Wheel gestures inside scrollable phone lists stay isolated so they never hijack outer page scrolling.
- **Contact form & copy:** Requires a valid `formspreeEndpoint` in `PORTFOLIO_CONFIG`. The email copy button uses the Clipboard API with a timeout and `execCommand('copy')` fallback for restricted browser contexts.
- **Icons:** UI icons load from Lucide (`unpkg.com/lucide@latest`), while the `LinkedIn`, `GitHub`, and `LeetCode` marks in `#contact` and the scrapbook sticker are inline SVGs so they always render cleanly.
