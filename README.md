# LazyBuilder

**LazyBuilder** is a **personal web builder** application for assembling, customizing, and exporting modular React websites from a visual workspace.

## Description

LazyBuilder provides a single workspace to compose multi-section websites without writing boilerplate layout code from scratch. You can choose from pre-built section templates, customize text, fonts, colors, and per-section images, preview changes live in the browser, and export a standalone React + Vite + Tailwind CSS project.

## How It Works

1. **Choose & Arrange Sections:** Combine modular sections from `src/sections/` (navbars, heroes, feature showcases, bento grids, animated cards, galleries, carousels, contact forms, and footers).
2. **Customize Content, Typography & Images:** Edit copy and button actions (`src/utils/buttonActions.js`), style sections (`src/components/StyledSectionWrapper.jsx`), pick fonts (`src/utils/fontCatalog.js`), manage per-section images (`src/components/SectionImageControls.jsx`), and switch or configure projects (`src/components/ProjectsMenuPage.jsx`, `src/builder/clientAdminV2.js`).
3. **Preview & Export:** Preview the assembled site live and export a runnable React + Vite + Tailwind CSS bundle via `src/builder/exportSite.js`.

## Project Structure

- `src/App.jsx` — Main builder workspace and live preview
- `src/builder/clientAdminV2.js` — Site/client configuration and persistence
- `src/builder/exportSite.js` — Standalone React + Vite + Tailwind project exporter
- `src/components/` — `ProjectsMenuPage.jsx`, `SectionImageControls.jsx`, `StyledSectionWrapper.jsx`, `ConfirmModal.jsx`
- `src/sections/` — Reusable section templates registered in `src/sections/index.js`
- `src/utils/` — `buttonActions.js`, `fontCatalog.js`, `imageHelpers.js`, `scrollToContact.js`

## Running Locally

```bash
git clone [https://github.com/satsuuuuuu/lazybuilder.git](https://github.com/satsuuuuuu/lazybuilder.git)
cd lazybuilder
npm install
npm run dev
```
