# LazyBuilder — Technical Documentation

## Overview

**LazyBuilder** is a **personal web builder** built with React, Vite, and Tailwind CSS. It separates page structure, visual styling, asset/font utilities, and site export logic into modular directories under `src/`.

## Core Modules

- **`src/App.jsx` & `src/components/ProjectsMenuPage.jsx`:** Main builder workspace, live canvas preview, and project switching interface.
- **`src/sections/` & `src/sections/index.js`:** Library of reusable website sections registered in a central index.
- **`src/components/SectionImageControls.jsx`:** Controls for uploading, replacing, or adjusting images at the individual section level.
- **`src/components/StyledSectionWrapper.jsx`:** Shared wrapper applying consistent spacing, theme rules, and section-level styling.
- **`src/builder/clientAdminV2.js`:** Handles site/client configuration state and persistence settings for built websites.
- **`src/builder/exportSite.js`:** Packages selected sections, assets, and configuration into an exportable website project.
- **`src/utils/`:** Helpers for button actions (`buttonActions.js`), typography options (`fontCatalog.js`), image processing (`imageHelpers.js`), and smooth scrolling (`scrollToContact.js`).
