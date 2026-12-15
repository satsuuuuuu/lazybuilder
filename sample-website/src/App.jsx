import { useEffect, useState } from "react";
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
