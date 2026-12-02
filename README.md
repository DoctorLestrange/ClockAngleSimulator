<div align="center">

# Clock Hand Angle Simulator

**An interactive, zero-dependency analog clock simulator for visualizing and calculating the exact angle between hour and minute hands.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2575fc?style=for-the-badge&logo=githubpages&logoColor=white)](https://doctorlestrange.github.io/ClockAngleSimulator/)
[![Deploy to GitHub Pages](https://github.com/doctorlestrange/ClockAngleSimulator/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/doctorlestrange/ClockAngleSimulator/actions/workflows/deploy-pages.yml)
[![CI](https://github.com/doctorlestrange/ClockAngleSimulator/actions/workflows/ci.yml/badge.svg)](https://github.com/doctorlestrange/ClockAngleSimulator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-008052.svg)](LICENSE)

<h3>
  <a href="https://doctorlestrange.github.io/ClockAngleSimulator/">Open Live Web App &rarr;</a>
</h3>

</div>

---

## Overview

**Clock Hand Angle Simulator** helps students, educators, and curious minds see how analog clock hands move continuously in tandem and how the angle between them is computed. Starting cleanly at **12:00** (`0.0°`), you can drag the minute hand directly around the dial, scrub the synchronized hour and minute sliders, jump to common time presets, or step minute-by-minute using your keyboard.

Built as a lightweight, self-contained HTML5 Canvas application with no runtime frameworks or build dependencies, it adapts automatically to light and dark system themes, Windows High Contrast mode, reduced-motion preferences, and desktop or mobile viewports.

---

## Live App

Access the deployed simulator directly at:

> **https://doctorlestrange.github.io/ClockAngleSimulator/**

---

## Features

- **Direct Dial Manipulation** — Grab and drag the minute hand directly on the HiDPI HTML5 `<canvas>` dial, or click any position on the clock face to animate smoothly to that minute. Dragging continuously across 12 o'clock naturally increments or decrements the hour.
- **Smooth Motion & 180° Side-Flip Transitions** — Hands take the shortest angular path when animating between times. When the angle crosses `180°`, the shaded sector cross-fades cleanly while the angle badge glides across the center pivot to the smaller side.
- **Synchronized Sliders & Quick Presets** — Adjust **Hours** (`1–12`) and **Minutes** (`0–59`) via custom Material-inspired sliders (styled for both Chromium/WebKit and Firefox) that glide smoothly when operating the dial or resetting, plus quick presets (`3:00`, `6:00`, `9:00`, `10:10`) and **Reset to 12:00**.
- **Live Step-by-Step Formula Breakdown** — Displays:
  - Digital time and color-coded classification badge (**Zero**, **Acute**, **Right**, **Obtuse**, **Straight**)
  - **Smaller Angle** (`0.0°–180.0°`) and **Reflex Angle** (`180.0°–360.0°`)
  - Exact equations for **Hour hand from 12**, **Minute hand from 12**, and **Angular difference**
- **Accessible & Responsive** — Full keyboard navigation on the dial and sliders, `aria-live` announcements for screen readers, `prefers-reduced-motion` support, `forced-colors` high-contrast styling, and responsive mobile/desktop layouts.
- **Automatic Theme & State Persistence** — Follows OS `prefers-color-scheme` (light/dark) and persists your last selected time in `localStorage` when running standalone (with safe host `postMessage` / `pageVault` support when embedded in an iframe).

---

## How the Angle Math Works

On a standard 12-hour analog clock face (`360°` full circle):

- **Minute hand speed**: `360° / 60 min = 6°` per minute
- **Hour hand speed**: `360° / 12 hr = 30°` per hour, plus `30° / 60 min = 0.5°` per minute

For any time $H:M$ (where $H \in \{1..12\}$ and $M \in \{0..59\}$):

- **Hour hand angle from 12**: $\theta_h = (H \bmod 12) \times 30^\circ + M \times 0.5^\circ$
- **Minute hand angle from 12**: $\theta_m = M \times 6^\circ$
- **Angular difference**: $\Delta = |\theta_h - \theta_m|$

$$\theta_{\text{smaller}} = \min(\Delta,\, 360^\circ - \Delta), \qquad \theta_{\text{reflex}} = 360^\circ - \theta_{\text{smaller}}$$

---

## Controls & Keyboard Shortcuts

| Input | Action |
| :--- | :--- |
| **Drag on clock dial** | Rotate minute hand smoothly; crossing 12 o'clock wraps the hour naturally |
| **Click on clock dial** | Animate minute hand to the clicked minute |
| **`ArrowRight` / `ArrowUp`** *(dial focused)* | Advance time by **+1 minute** |
| **`ArrowLeft` / `ArrowDown`** *(dial focused)* | Move time back by **-1 minute** |
| **`Shift + Arrow`** *(dial focused)* | Step time by **±5 minutes** |
| **`PageUp` / `PageDown`** *(dial focused)* | Step time by **±1 hour** |
| **Hours / Minutes sliders** | Set hours (`1–12`) and minutes (`0–59`) directly |
| **Presets / Reset to 12:00** | Animate smoothly to `3:00`, `6:00`, `9:00`, `10:10`, or back to `12:00` |

---

## Project Structure

```text
ClockAngleSimulator/
├── .github/
│   └── workflows/
│       ├── ci.yml                # Runs verification tests on pushes & pull requests
│       └── deploy-pages.yml      # Validates, stages public assets, and deploys to GitHub Pages
├── tests/
│   └── verify.mjs                # Zero-dependency Node.js verification suite
├── .gitattributes                # Normalizes LF line endings across platforms
├── .gitignore                    # Excludes OS, editor, and staged _site artifacts
├── .nojekyll                     # Disables Jekyll processing on GitHub Pages
├── 404.html                      # Theme-aware fallback page for unknown routes
├── index.html                    # Self-contained Clock Hand Angle Simulator web app
├── LICENSE                       # MIT License
├── README.md                     # Project documentation
├── robots.txt                    # Search crawler directives and sitemap reference
└── sitemap.xml                   # XML sitemap for GitHub Pages URL
```

---

## Local Development & Verification

No package installation or build step is required. Any static HTTP server (or opening `index.html` directly) works out of the box.

```bash
# 1. Clone the repository
git clone https://github.com/doctorlestrange/ClockAngleSimulator.git
cd ClockAngleSimulator

# 2. Run the verification suite (requires Node.js 20+)
node tests/verify.mjs

# 3. Serve locally (using Python or Node)
python -m http.server 8080
# Then open http://localhost:8080 in your browser
```

---

## Automated GitHub Pages Deployment

This repository includes two GitHub Actions workflows:

- **`.github/workflows/deploy-pages.yml`** — Triggered automatically on pushes to `main` or `master` (and manually via **Actions → Deploy to GitHub Pages → Run workflow**). It runs `node tests/verify.mjs`, stages only the public site files (`index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`) into `_site/`, and publishes them via `actions/deploy-pages@v4`.
- **`.github/workflows/ci.yml`** — Runs `node tests/verify.mjs` on pushes and pull requests to catch regressions before merge.

### One-Time Repository Setup

When pushing to GitHub for the first time:

1. Open your repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` (or trigger the workflow manually in the **Actions** tab) — the app will publish to `https://doctorlestrange.github.io/ClockAngleSimulator/`.

---

## License

Distributed under the [MIT License](LICENSE).
