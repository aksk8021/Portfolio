# Ankit Singh — Portfolio

A responsive, aviation-inspired personal portfolio built with HTML, CSS and vanilla JavaScript modules.

## Structure

- `index.html` — page content and semantic markup
- `css/themes.css` — dark and light theme tokens
- `css/style.css` — core layout and component styles
- `css/responsive.css` — tablet and mobile layouts
- `css/animations.css` — reveal and reduced-motion styles
- `js/config.js` — public integration configuration
- `js/theme.js` — theme selection and persistence
- `js/navigation.js` — responsive navigation
- `js/runway-scroll.js` — airplane runway scroll indicator
- `js/contact.js` — Formspree contact submission
- `js/main.js` — application initialization

## Setup

1. Open `js/config.js`. Replace `GOOGLE_DRIVE_PROFILE_IMAGE_URL` with the Google Drive share link for your profile image. The page converts common Drive file links to an embeddable thumbnail URL.
2. Replace `GOOGLE_DRIVE_RESUME_URL` with the Google Drive share link for your resume. The `initExternalAssets()` function in `js/main.js` applies it to every element marked `data-resume-link`.
3. Replace `FORMSPREE_ENDPOINT` with your Formspree form endpoint, for example `https://formspree.io/f/your-form-id`.
4. Ensure both Drive files are shared so intended visitors can view them (typically “Anyone with the link” → Viewer for a public portfolio). Do not add Gmail credentials or private API tokens to frontend files.

## Run locally

Because this project uses JavaScript modules, run it through a local HTTP server rather than opening `index.html` directly.

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Notes

- Theme preference is saved in local storage; the first visit follows the operating system preference.
- The airplane indicator supplements normal page scrolling and supports dragging and keyboard navigation. It points upward while scrolling up and downward while scrolling down.
- The contact form requires a configured Formspree endpoint.
- The resume PDF should be hosted outside this repository. The `.gitignore` excludes PDF files as an additional safeguard.
