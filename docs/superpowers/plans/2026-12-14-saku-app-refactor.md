# Saku-App Modular ES Modules & PWA Refactor Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor Saku-App into clean JavaScript ES Modules (`type="module"`), polish iOS 18 / macOS Sequoia UI & accessibility (`390x844`), and verify GitHub Pages (`/Saku-App/`) PWA readiness.

**Architecture:** Vanilla HTML5 (`index.html`), CSS3 (`css/styles.css`), and ES Modules (`js/storage.js`, `js/motion.js`, `js/app.js`) with static `manifest.webmanifest`, `sw.js`, and PNG icons in `assets/icons/`. All paths use relative `./` so the app works both at root and at `/Saku-App/` on GitHub Pages.

**Tech Stack:** HTML5, CSS3 Custom Properties, Tailwind CSS CDN, Motion (`11.11.13`), Vanilla JS ES Modules, Service Worker API.

---

### Task 1: Refactor `js/storage.js` and `js/motion.js` to ES Modules

**Files:**
- Modify: `js/storage.js`
- Modify: `js/motion.js`

- [ ] Export constants, state/prefs helpers, formatters, and `exportToCSV` from `js/storage.js`.
- [ ] Export `runSpring`, `bindTactilePress`, `showToast`, `showModal`, `closeModal`, and `setupSheetSwipeDismiss` from `js/motion.js`.
- [ ] Verify syntax with `node --input-type=module --check`.

### Task 2: Refactor `js/app.js` to ES Module & Bind Handlers

**Files:**
- Modify: `js/app.js`
- Modify: `index.html`

- [ ] Import required symbols from `./storage.js` and `./motion.js`.
- [ ] Replace `<script src="./js/storage.js">` / `motion.js` / `app.js` with `<script type="module" src="./js/app.js"></script>`.
- [ ] Expose UI action handlers on `window` so dynamic template `onclick` attributes continue to work seamlessly.

### Task 3: UI Polish (`impeccable`) & Accessibility Audit (`web-design-guidelines`)

**Files:**
- Modify: `css/styles.css`
- Modify: `index.html`
- Modify: `js/app.js`

- [ ] Add `color-scheme: dark` to `html.dark`, `touch-action: manipulation` on buttons, explicit `transition` properties (no `transition: all`), `:focus-visible` ring, `prefers-reduced-motion`, and `overscroll-behavior: contain` on modal sheet.
- [ ] Add `role="status" aria-live="polite"` to `#toast`, `role="dialog" aria-modal="true"` to `#modal-backdrop`, `aria-label="Navigasi utama"` and `aria-current="page"` on bottom nav, and `min-h-[44px]` touch targets.

### Task 4: Verification (`verification-before-completion`)

- [ ] Verify ES module syntax (`node --check` / module parse) on all JS files.
- [ ] Verify `manifest.webmanifest` JSON and all relative `./` paths exist on disk.
- [ ] Serve locally and verify HTTP 200 on all assets and zero console errors.
