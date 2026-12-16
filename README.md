## Current Capabilities
- **Per-Section Admin & `/#admin` Access:** Every section has its own dedicated admin controls on the admin side, easily accessible via `/#admin` using the default password `admin` when no custom password is set in the builder.
- **Full Developable Codebase Export:** Exports a complete, standalone React + Vite + Tailwind CSS project (`src/sections/`, `src/components/`, `src/data/site-config.json`)�not a locked static template�giving you full ownership to customize components, add custom logic, or deploy code-level changes directly in your own editor.

- Create, open, rename, duplicate, trash, restore, and permanently delete website projects stored locally
- Apply starter presets (`Acme Industries`, `Wireframe Showcase`, `Blank Canvas`)
- Toggle between Desktop and Mobile viewport previews
- Undo edits (`Ctrl+Z` / `Cmd+Z` or toolbar Undo), save locally, and configure Site Admin Options (SHA-256 admin passcode, Vercel project/domain, Web3Forms key/subject, Supabase URL/key/table)
- Add sections from the Block Library (`Navbar`, `Hero`, `Sections`, `Carousels`, `Footers`, `Contacts`) with single-navbar enforcement per page
- Reorder sections via drag-and-drop or up/down arrows, edit `#anchor` section IDs, configure button actions (`scroll_section`, `scroll_contact`, `scroll_top`, `mailto`, `tel`, external URL), customize field typography (`Aa`: Google Font, weight, size, color), manage list items (`cards`, `slides`, `items`), set section background colors/images, and toggle GSAP scroll/entrance animations
- Add a freeform Blank Canvas section from the dedicated `ADD BLANK CANVAS` button
- Add shapes and objects onto Blank Canvas: Editable Text, Square/Rectangle (`rect`), Circle (`circle`), Triangle (`triangle`), Diamond (`diamond`), Pill Shape (`pill`), Accent Bar (`line`), and Image (`image`)
- Drag objects to move them anywhere on the canvas and drag 8 Canva-style handles (4 corners + 4 sides) to resize with live `W × H px` dimensions
- Double-click text objects to edit inline (`Enter` to save, `Shift+Enter` for newline)
- `Shift + Click` multiple objects on the canvas or in Object Layers to move them as a group, batch-edit shared fill/border/opacity/radius, or delete them together
- Upload or paste an image URL into an Image object, then drag and drop the image over any shape (`rect`, `circle`, `triangle`, `diamond`, `pill`, `line`) to clip it inside that shape (or click `Unclip Shape` to detach)
- Press `Backspace` or `Delete` to remove selected Blank Canvas objects
- Collapse and expand sidebar groups (`templates`, `Block Library`, `Page Layers`, `Object Layers`) independently
- Export a standalone Vite + React + Tailwind CSS project ZIP containing:
  - `package.json`
  - `vite.config.js`
  - `index.html`
  - `src/main.jsx`
  - `src/index.css`
  - `src/App.jsx`
  - `src/siteConfig.js`
  - `src/components/Navbar.jsx`
  - `src/components/Hero.jsx`
  - `src/components/Sections.jsx`
  - `src/components/Carousels.jsx`
  - `src/components/Footers.jsx`
  - `src/components/Contacts.jsx`
  - `src/components/BlankCanvas.jsx`
  - `src/components/AdminPage.jsx`
  - `src/utils/supabaseClient.js`
  - `src/utils/web3forms.js`
  - `public/logo.png`

---
# LAzy builder — Capabilities, Controls & Current Updates

## Capabilities & Controls

- **Project & Workspace Management:** Switch between the **Projects** menu and the visual builder (`ProjectsMenuPage`), create/rename/duplicate/trash/restore projects, apply starter presets (`Acme Industries`, `Wireframe Showcase`, `Blank Canvas`), toggle **Desktop** and **Mobile** viewports, step back with **Undo** (`Ctrl+Z` / `Cmd+Z`), save changes locally, configure **Site Admin Options** (passcode, Vercel, Web3Forms, Supabase), and export a standalone **ZIP**.
- **Section & Layer Controls:** Add blocks from the **Block Library** (including single-navbar enforcement per page), reorder sections via drag-and-drop or up/down buttons in **Page Layers**, configure section `#anchor` IDs, button actions, field typography (`Aa`), list items, section backgrounds, and GSAP animations.
- **Canva-Style Resize Handles:** Select any object on **Blank Canvas** to drag its **4 corners** (`nw`, `ne`, `sw`, `se`) or **4 sides** (`n`, `e`, `s`, `w`) with a live pixel readout (`width × height px`) while dragging and clean single-commit state updates.
- **Drag-to-Move & Inline Text Editing:** Hold and drag objects to reposition across the canvas, or double-click text objects to edit text inline (`Enter` to commit, `Shift+Enter` for newline).
- **Shift + Click Multi-Select & Batch Editing:** Hold **Shift** and click multiple objects on the canvas or in **Object Layers** to select a group, drag the selected group together, batch-edit shared styling (fill color, border color/style/width, transparency, corner radius), or delete all selected items at once.
- **Image Elements & Drag-Into-Shape Clipping:** Add **+ Image** objects from the inspector, upload a file or paste an image URL, and drag an image over a shape (`rect`, `circle`, `triangle`, `diamond`, `pill`, `line`) until highlighted to snap and clip inside the shape (or click **Unclip Shape** to detach).
- **Backspace / Delete Removal:** Press **Backspace** or **Delete** while an object or multi-selected group is selected on **Blank Canvas** (outside text inputs or `contentEditable` fields) to remove it.

## Current Updates

- **Hooks Order Stabilization:** Moved the `Backspace`/`Delete` keyboard shortcut `useEffect` into a single hook above the `view === "menu"` early return in `src/App.jsx` so switching between the projects menu and builder preserves hook order consistently.
- **Image Object & Clipping Support:** Added dedicated `image` object creation, inspector upload/URL/unclip controls, and shape-clipping drag-and-drop behavior on **Blank Canvas**.

---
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
