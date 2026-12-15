import JSZip from "jszip";
import { buildClientAdminV2Script } from "./clientAdminV2";

const builderSectionFiles = import.meta.glob("../sections/**/*", {
  eager: true,
  query: "?raw",
  import: "default",
});

const builderUtilsFiles = import.meta.glob("../utils/**/*", {
  eager: true,
  query: "?raw",
  import: "default",
});

const builderComponentsFiles = import.meta.glob("../components/**/*", {
  eager: true,
  query: "?raw",
  import: "default",
});

async function sha256Hex(str) {
  const buf = new TextEncoder().encode(str || "admin");
  const hashBuf = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toComponentName(type, index) {
  const cleaned = String(type || "Section")
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/[^a-zA-Z0-9]/g, "");
  const base = cleaned ? cleaned[0].toUpperCase() + cleaned.slice(1) : "Section";
  return `${base}Section${index + 1}`;
}

function buildSectionAdminJsxFile(sec, index) {
  const props = sec.props || {};
  const imageKeys = Object.keys(props).filter((k) => k.toLowerCase().includes("image"));
  if (!imageKeys.includes("bgImage")) imageKeys.push("bgImage");

  const listKey = Array.isArray(props.products)
    ? "products"
    : Array.isArray(props.cards)
    ? "cards"
    : Array.isArray(props.items)
    ? "items"
    : Array.isArray(props.slides)
    ? "slides"
    : "items";

  const textKeys = Object.keys(props).filter(
    (k) =>
      typeof props[k] === "string" &&
      !k.toLowerCase().includes("image") &&
      !["bgColor", "fontFamily", "textColor"].includes(k)
  );

  const adminCompName = `${toComponentName(sec.type, index)}Admin`;

  return `export const SECTION_ADMIN_META = {
  sectionIndex: ${index},
  sectionId: ${JSON.stringify(sec.id)},
  sectionType: ${JSON.stringify(sec.type)},
  imageKeys: ${JSON.stringify(imageKeys)},
  textKeys: ${JSON.stringify(textKeys)},
  collectionKey: ${JSON.stringify(listKey)},
};

export function ${adminCompName}({ section, onChangeSection }) {
  const currentProps = section?.props || {};

  const updateField = (key, value) => {
    onChangeSection({
      ...section,
      props: { ...currentProps, [key]: value },
    });
  };

  return (
    <div data-lb-section-admin={${JSON.stringify(sec.id)}} className="space-y-3 rounded-xl border-2 border-stone-900 bg-white p-4">
      <div className="flex items-center justify-between">
        <strong className="text-xs font-extrabold uppercase">
          Section ${index + 1} Admin ({SECTION_ADMIN_META.sectionType})
        </strong>
      </div>
      {SECTION_ADMIN_META.imageKeys.map((imgKey) => (
        <div key={imgKey} className="space-y-1">
          <label className="block text-[11px] font-bold">{imgKey}</label>
          <input
            type="text"
            value={currentProps[imgKey] || ""}
            onChange={(e) => updateField(imgKey, e.target.value)}
            placeholder="Image URL or data URL"
            className="w-full rounded-lg border border-stone-400 px-2.5 py-1.5 text-xs"
          />
        </div>
      ))}
      {SECTION_ADMIN_META.textKeys.map((txtKey) => (
        <div key={txtKey} className="space-y-1">
          <label className="block text-[11px] font-bold">{txtKey}</label>
          <input
            type="text"
            value={currentProps[txtKey] || ""}
            onChange={(e) => updateField(txtKey, e.target.value)}
            className="w-full rounded-lg border border-stone-400 px-2.5 py-1.5 text-xs"
          />
        </div>
      ))}
    </div>
  );
}
`;
}

export async function exportStandaloneZip(siteTitle = "Exported Website", sections = [], cmsOptions = {}) {
  const zip = new JSZip();
  const safeTitle = String(siteTitle || "Exported Website").trim();
  const slug = safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "website";
  const passHash = await sha256Hex(cmsOptions.passcode || "admin");

  const sectionsFolder = zip.folder("src/sections");
  const adminFolder = zip.folder("src/admin");
  const dataFolder = zip.folder("src/data");
  const componentsFolder = zip.folder("src/components");
  const configFolder = zip.folder("config");
  zip.folder("public");

  const utilsFolder = zip.folder("src/utils");

  for (const [filePath, rawContent] of Object.entries(builderSectionFiles)) {
    if (typeof rawContent !== "string") continue;
    const relPath = filePath.replace(/^\.\.\/sections\//, "");
    if (!relPath) continue;
    sectionsFolder.file(relPath, rawContent);
  }

  for (const [filePath, rawContent] of Object.entries(builderUtilsFiles)) {
    if (typeof rawContent !== "string") continue;
    const relPath = filePath.replace(/^\.\.\/utils\//, "");
    if (!relPath) continue;
    utilsFolder.file(relPath, rawContent);
  }

  for (const [filePath, rawContent] of Object.entries(builderComponentsFiles)) {
    if (typeof rawContent !== "string") continue;
    const relPath = filePath.replace(/^\.\.\/components\//, "");
    if (!relPath) continue;
    componentsFolder.file(relPath, rawContent);
  }

  const sectionManifest = [];
  const adminExports = [];

  sections.forEach((sec, idx) => {
    const prefix = String(idx + 1).padStart(2, "0");
    const safeType = String(sec.type || "section").replace(/[^a-z0-9_-]+/gi, "-");
    const compName = toComponentName(sec.type, idx);
    const adminCompName = `${compName}Admin`;
    const adminFileName = `${prefix}-${safeType}-admin.jsx`;

    adminFolder.file(adminFileName, buildSectionAdminJsxFile(sec, idx));
    adminExports.push(
      `export { ${adminCompName}, SECTION_ADMIN_META as ${compName}AdminMeta } from "./${adminFileName.replace(
        /\.jsx$/,
        ""
      )}";`
    );

    sectionManifest.push({
      order: idx + 1,
      id: sec.id,
      type: sec.type,
      component: compName,
      adminFile: `src/admin/${adminFileName}`,
    });
  });

  adminFolder.file("index.js", `${adminExports.join("\n")}\n`);

  const fullConfig = {
    siteTitle: safeTitle,
    siteSlug: slug,
    exportedAt: new Date().toISOString(),
    includeAdmin: cmsOptions.includeAdmin !== false,
    sectionsManifest: sectionManifest,
    vercel: {
      projectName: cmsOptions.vercelProjectName || slug,
      customDomain: cmsOptions.vercelDomain || "",
      framework: "vite",
      outputDirectory: "dist",
    },
    web3forms: {
      accessKey: cmsOptions.web3FormsKey || "",
      recipientEmail: cmsOptions.web3FormsEmail || "",
      subjectPrefix: cmsOptions.web3FormsSubject || `New Inquiry — ${safeTitle}`,
    },
    database: {
      provider: "supabase",
      supabaseUrl: cmsOptions.supabaseUrl || "",
      supabaseKey: cmsOptions.supabaseKey || "",
      tableName: cmsOptions.supabaseTable || "site_configs",
    },
    sections,
  };

  const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(safeTitle)}</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%232563EB'/><text x='16' y='22' font-size='16' font-weight='bold' text-anchor='middle' fill='white'>L</text></svg>" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Fraunces:ital,wght@0,400;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;600&family=Inter:wght@400;500;600;700;800&family=Lexend+Mega:wght@400;500;600;700;800&family=Lexend:wght@400;500;600;700;800&family=Montserrat:wght@400;600;700;800&family=Outfit:wght@400;600;700;800&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;600;700&display=swap" />
</head>
<body class="bg-white text-stone-900 antialiased">
  <div id="root"></div>
  <script>
    window.__LAZYBUILDER_CONFIG__ = ${JSON.stringify(fullConfig, null, 2)};
  </script>
  <script type="module" src="/src/main.jsx"></script>
  <script src="./src/components/client-admin-v2.js"></script>
</body>
</html>`;

  const viteConfigJs = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`;

  const indexCss = `@import "tailwindcss";

html,
body {
  margin: 0;
  padding: 0;
  font-family: "Inter", system-ui, -apple-system, sans-serif;
}
`;

  const srcAppJsx = `import { useEffect, useState } from "react";
import { SECTION_REGISTRY } from "./sections/index.js";

function loadInitialSections() {
  const cfg = window.__LAZYBUILDER_CONFIG__ || {};
  const slug = cfg.siteSlug || "website";
  try {
    const saved = localStorage.getItem("lb_admin_panel_" + slug);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return Array.isArray(cfg.sections) ? cfg.sections : [];
}

export default function App() {
  const [sections, setSections] = useState(loadInitialSections);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key && e.key.startsWith("lb_admin_panel_")) {
        setSections(loadInitialSections());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-stone-900">
      {sections.map((sec, idx) => {
        const meta = SECTION_REGISTRY?.[sec.type];
        const Comp = meta?.component;
        if (!Comp) return null;
        const isNavbar = meta?.category === "Navbar" || String(sec.type || "").startsWith("navbar_");
        if (isNavbar) {
          return (
            <div
              key={sec.id || idx}
              data-lb-section-id={sec.id}
              data-lb-section-type={sec.type}
              className="sticky top-0 z-50 w-full"
            >
              <Comp {...(sec.props || {})} />
            </div>
          );
        }
        return (
          <div
            key={sec.id || idx}
            data-lb-section-id={sec.id}
            data-lb-section-type={sec.type}
            className="w-full px-4 sm:px-6 lg:px-10"
          >
            <div className="mx-auto w-full max-w-6xl">
              <Comp {...(sec.props || {})} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
`;

  const mainJsx = `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`;

  const packageJson = JSON.stringify(
    {
      name: slug,
      private: true,
      version: "1.0.0",
      type: "module",
      scripts: {
        dev: "vite",
        build: "vite build",
        preview: "vite preview",
      },
      dependencies: {
        "@gsap/react": "^2.1.1",
        gsap: "^3.12.5",
        jszip: "^3.10.1",
        "lucide-react": "^0.460.0",
        react: "^19.0.0",
        "react-dom": "^19.0.0",
      },
      devDependencies: {
        "@tailwindcss/vite": "^4.0.0",
        "@vitejs/plugin-react": "^4.3.4",
        tailwindcss: "^4.0.0",
        vite: "^6.0.0",
      },
    },
    null,
    2
  );

  const vercelJson = JSON.stringify(
    {
      version: 2,
      framework: "vite",
      buildCommand: "npm run build",
      outputDirectory: "dist",
      rewrites: [{ source: "/(.*)", destination: "/index.html" }],
    },
    null,
    2
  );

  const supabaseSql = `-- Run in Supabase SQL Editor so client #admin changes save to the database
create table if not exists public.${fullConfig.database.tableName || "site_configs"} (
  site_slug text primary key,
  site_title text not null,
  admin_version text,
  sections jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.${fullConfig.database.tableName || "site_configs"} enable row level security;

drop policy if exists "Allow anon read/write for site_configs" on public.${
    fullConfig.database.tableName || "site_configs"
  };
create policy "Allow anon read/write for site_configs"
  on public.${fullConfig.database.tableName || "site_configs"}
  for all
  using (true)
  with check (true);
`;

  const readmeMd = `# ${safeTitle}

Exported with **LAzy builder** as a Vite + React + Tailwind CSS v4 project.

## Local Development

\`\`\`bash
npm install
npm run dev
\`\`\`

## Deploy to Vercel

- Framework Preset: **Vite**
- Build Command: \`npm run build\`
- Output Directory: \`dist\`
`;

  zip.file("index.html", indexHtml);
  zip.file("vite.config.js", viteConfigJs);
  zip.file("src/index.css", indexCss);
  zip.file("src/main.jsx", mainJsx);
  zip.file("src/App.jsx", srcAppJsx);
  dataFolder.file("site-config.json", JSON.stringify(fullConfig, null, 2));
  componentsFolder.file(
    "client-admin-v2.js",
    buildClientAdminV2Script(safeTitle, slug, passHash, fullConfig)
  );
  configFolder.file("vercel.json", vercelJson);
  configFolder.file("supabase-setup.sql", supabaseSql);
  zip.file("package.json", packageJson);
  zip.file("README.md", readmeMd);

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug}-lazybuilder.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}



