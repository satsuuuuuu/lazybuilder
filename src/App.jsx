import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Database,
  Download,
  FolderKanban,
  Monitor,
  Play,
  Plus,
  Smartphone,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import { SECTION_CATEGORIES, SECTION_REGISTRY } from "./sections";
import { exportStandaloneZip } from "./builder/exportSite";
import { compressImageFile } from "./utils/imageHelpers";
import { FONT_WEIGHTS, GOOGLE_FONTS } from "./utils/fontCatalog";
import { StyledSectionWrapper } from "./components/StyledSectionWrapper";
import { ProjectsMenuPage } from "./components/ProjectsMenuPage";
import { scrollToContact } from "./utils/scrollToContact";

const TEMPLATES = {
  namaido: {
    name: "NAMAIDO Manufacturing",
    sections: [
      {
        id: "n1",
        type: "hero_parallax",
        props: {
          ...SECTION_REGISTRY.hero_parallax.defaultProps,
          badge: "NAMAIDO MANUFACTURING INC.",
          title: "Precision Polyurethane, Rubber & Metal Fabrication",
          subtitle: "Custom-engineered QUARETHANE components built for demanding industrial operations.",
          ctaText: "Explore QUARETHANE",
        },
      },
      { id: "n2", type: "namaido_why", props: { ...SECTION_REGISTRY.namaido_why.defaultProps } },
      { id: "n3", type: "namaido_products", props: { ...SECTION_REGISTRY.namaido_products.defaultProps } },
      { id: "n4", type: "expandable_bars", props: { ...SECTION_REGISTRY.expandable_bars.defaultProps, heading: "What We Do?" } },
      {
        id: "n5",
        type: "marquee_footer",
        props: {
          ...SECTION_REGISTRY.marquee_footer.defaultProps,
          brandName: "NAMAIDO MANUFACTURING INC.",
          tagline: "Custom Polyurethane & Industrial Fabrication",
          marqueeTop: "POLYURETHANE • QUARETHANE • RUBBER MOLDING • METAL FABRICATION •",
          marqueeBottom: "PRECISION • DURABILITY • INDUSTRIAL SOLUTIONS • NAMAIDO •",
        },
      },
    ],
  },
  industrial: {
    name: "Wireframe Showcase",
    sections: [
      { id: "s1", type: "hero_parallax", props: { ...SECTION_REGISTRY.hero_parallax.defaultProps } },
      { id: "s2", type: "split_media_left", props: { ...SECTION_REGISTRY.split_media_left.defaultProps } },
      { id: "s3", type: "two_col_cards", props: { ...SECTION_REGISTRY.two_col_cards.defaultProps } },
      { id: "s4", type: "asymmetric_gallery", props: { ...SECTION_REGISTRY.asymmetric_gallery.defaultProps } },
      { id: "s5", type: "three_col_cards", props: { ...SECTION_REGISTRY.three_col_cards.defaultProps } },
      { id: "s6", type: "four_col_compact", props: { ...SECTION_REGISTRY.four_col_compact.defaultProps } },
      { id: "s7", type: "two_col_horizontal_pairs", props: { ...SECTION_REGISTRY.two_col_horizontal_pairs.defaultProps } },
      { id: "s8", type: "marquee_footer", props: { ...SECTION_REGISTRY.marquee_footer.defaultProps } },
    ],
  },
  blank: {
    name: "Blank Canvas",
    sections: [],
  },
};

const STORAGE_PROJECTS_KEY = "lazybuilder_projects_v1";
const STORAGE_TRASH_KEY = "lazybuilder_trash_v1";

const HIDDEN_STRING_KEYS = new Set([
  "bgColor",
  "bgImage",
  "fontFamily",
  "textColor",
  "ctaHref",
  "accentColor",
]);

function readFileAsDataUrl(file, cb) {
  compressImageFile(file).then(cb);
}

function createInitialProjects() {
  return [
    {
      id: "proj_namaido_default",
      name: "NAMAIDO Manufacturing",
      sections: structuredClone(TEMPLATES.namaido.sections),
      updatedAt: Date.now(),
    },
    {
      id: "proj_wireframes_default",
      name: "Wireframe Showcase",
      sections: structuredClone(TEMPLATES.industrial.sections),
      updatedAt: Date.now() - 3600 * 1000,
    },
  ];
}

export default function App() {
  const [projects, setProjects] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return createInitialProjects();
  });

  const [trashedProjects, setTrashedProjects] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TRASH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const [view, setView] = useState("menu");
  const [activeProjectId, setActiveProjectId] = useState(() => projects[0]?.id || "proj_namaido_default");

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;
  const siteTitle = activeProject?.name || "NAMAIDO Manufacturing";
  const sections = activeProject?.sections || [];

  const [activeCategory, setActiveCategory] = useState("Sections");
  const [viewport, setViewport] = useState("desktop");
  const [selectedId, setSelectedId] = useState(() => sections[0]?.id || null);
  const [replayMap, setReplayMap] = useState({});
  const [activeTypoField, setActiveTypoField] = useState(null);
  const [showBackendModal, setShowBackendModal] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
    const handleManualSave = () => {
    if (!activeProject) return;
    try {
      const updatedProj = { ...activeProject, updatedAt: Date.now() };
      const nextProjects = projects.map((p) => (p.id === activeProject.id ? updatedProj : p));
      setProjects(nextProjects);
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(nextProjects));
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1600);
    } catch {}
  };

  const [cmsOptions, setCmsOptions] = useState({
    passcode: "admin",
    includeAdmin: true,
    supabaseUrl: "",
    supabaseKey: "",
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
    } catch {}
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRASH_KEY, JSON.stringify(trashedProjects));
    } catch {}
  }, [trashedProjects]);

  const setSiteTitle = (newName) => {
    if (!activeProject) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id ? { ...p, name: newName, updatedAt: Date.now() } : p
      )
    );
  };

  const setSections = (updater) => {
    if (!activeProject) return;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProject.id) return p;
        const nextSections = typeof updater === "function" ? updater(p.sections || []) : updater;
        return { ...p, sections: nextSections, updatedAt: Date.now() };
      })
    );
  };

  const handleOpenProject = (id) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    setActiveProjectId(target.id);
    setSelectedId(target.sections?.[0]?.id || null);
    setActiveTypoField(null);
    setView("builder");
  };

  const handleCreateProject = (name, presetKey) => {
    const preset = TEMPLATES[presetKey] || TEMPLATES.namaido;
    const clonedSections = structuredClone(preset.sections);
    const created = {
      id: `proj_${Date.now()}`,
      name,
      sections: clonedSections,
      updatedAt: Date.now(),
    };
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(created.id);
    setSelectedId(clonedSections[0]?.id || null);
    setActiveTypoField(null);
    setView("builder");
  };

  const handleDuplicateProject = (id) => {
    const src = projects.find((p) => p.id === id);
    if (!src) return;
    const copy = {
      id: `proj_${Date.now()}`,
      name: `${src.name} (Copy)`,
      sections: structuredClone(src.sections || []),
      updatedAt: Date.now(),
    };
    setProjects((prev) => [copy, ...prev]);
  };

  const handleRenameProject = (id, newName) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: newName, updatedAt: Date.now() } : p))
    );
  };

  const handleMoveToTrash = (id) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);
    setTrashedProjects((prev) => [{ ...target, trashedAt: Date.now() }, ...prev]);
    if (activeProjectId === id) {
      setActiveProjectId(remaining[0]?.id || null);
    }
  };

  const handleRestoreProject = (id) => {
    const target = trashedProjects.find((p) => p.id === id);
    if (!target) return;
    const { trashedAt, ...cleanProj } = target;
    setTrashedProjects((prev) => prev.filter((p) => p.id !== id));
    setProjects((prev) => [{ ...cleanProj, updatedAt: Date.now() }, ...prev]);
    if (!activeProjectId) setActiveProjectId(cleanProj.id);
  };

  const handleDeleteForever = (id) => {
    setTrashedProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleEmptyTrash = () => {
    setTrashedProjects([]);
  };

  if (view === "menu") {
    return (
      <ProjectsMenuPage
        projects={projects}
        trashedProjects={trashedProjects}
        onOpenProject={handleOpenProject}
        onCreateProject={handleCreateProject}
        onDuplicateProject={handleDuplicateProject}
        onRenameProject={handleRenameProject}
        onMoveToTrash={handleMoveToTrash}
        onRestoreProject={handleRestoreProject}
        onDeleteForever={handleDeleteForever}
        onEmptyTrash={handleEmptyTrash}
      />
    );
  }

  const selected = sections.find((s) => s.id === selectedId) || null;

  const updateProps = (id, patch) => {
    setSections((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, props: { ...sec.props, ...patch } } : sec))
    );
  };

  const updateFieldStyle = (secId, fieldKey, stylePatch) => {
    const sec = sections.find((s) => s.id === secId);
    if (!sec) return;
    const prevStyles = sec.props.textStyles || {};
    const prevField = prevStyles[fieldKey] || {};
    updateProps(secId, {
      textStyles: {
        ...prevStyles,
        [fieldKey]: { ...prevField, ...stylePatch },
      },
    });
  };

  const addSection = (type) => {
    const def = SECTION_REGISTRY[type];
    if (!def) return;
    const newId = `sec_${Date.now()}`;
    setSections((prev) => [...prev, { id: newId, type, props: structuredClone(def.defaultProps) }]);
    setSelectedId(newId);
    setActiveTypoField(null);
  };

  const moveSection = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSections(copy);
  };

  const deleteSection = (id) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const categoryBlocks = Object.entries(SECTION_REGISTRY).filter(
    ([, def]) => def.category === activeCategory
  );

  const listKey = selected
    ? Array.isArray(selected.props.cards)
      ? "cards"
      : Array.isArray(selected.props.slides)
      ? "slides"
      : Array.isArray(selected.props.items)
      ? "items"
      : null
    : null;

  const addListItem = () => {
    if (!selected || !listKey) return;
    const arr = selected.props[listKey];
    const template = arr[0] || { title: "New Item", description: "Item description", image: "" };
    const newItem = {
      ...structuredClone(template),
      id: `item_${Date.now()}`,
      title: `New ${template.title || "Item"}`,
    };
    updateProps(selected.id, { [listKey]: [...arr, newItem] });
  };

  const removeListItem = (idx) => {
    if (!selected || !listKey) return;
    updateProps(selected.id, {
      [listKey]: selected.props[listKey].filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="flex h-screen flex-col bg-[#F4F5F7] text-[#111827]">
      <header className="flex h-16 shrink-0 items-center justify-between border-b-2 border-[#111827] bg-white px-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setView("menu")}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1.5 text-xs font-extrabold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            <FolderKanban className="size-3.5 text-[#2563EB]" />
            Projects
          </button>

          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="LAzy builder logo"
              className="h-9 w-9 rounded-lg border-2 border-[#111827] bg-white object-contain p-0.5 shadow-[2px_2px_0px_#111827]"
            />
            <div className="hidden leading-none xl:block">
              <span className="font-display text-base font-extrabold tracking-tight text-[#111827]">
                LAzy <span className="font-medium text-slate-400">builder</span>
              </span>
              <span className="mt-0.5 block text-[9px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                Website Made Easy
              </span>
            </div>
          </div>

          <input
            type="text"
            value={siteTitle}
            onChange={(e) => setSiteTitle(e.target.value)}
            aria-label="Website Title"
            className="w-40 rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1.5 text-xs font-semibold text-[#111827] focus:bg-white focus:outline-none"
          />

          <select
            aria-label="Load Preset"
            defaultValue=""
            onChange={(e) => {
              const tpl = TEMPLATES[e.target.value];
              if (tpl) {
                const cloned = structuredClone(tpl.sections);
                setSections(cloned);
                setSelectedId(cloned[0]?.id || null);
                setActiveTypoField(null);
                e.target.value = "";
              }
            }}
            className="rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827]"
          >
            <option value="" disabled>
              Apply Preset...
            </option>
            <option value="namaido">Preset: NAMAIDO</option>
            <option value="industrial">Preset: All 6 Wireframes</option>
            <option value="blank">Preset: Blank Canvas</option>
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-1 shadow-[2px_2px_0px_#111827]">
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition ${
              viewport === "desktop" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-white"
            }`}
          >
            <Monitor className="size-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition ${
              viewport === "mobile" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-white"
            }`}
          >
            <Smartphone className="size-3.5" />
            Mobile
          </button>
        </div>

        <div className="flex items-center gap-2.5">
                    <button
            type="button"
            onClick={handleManualSave}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111827] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-emerald-50 active:translate-y-0"
          >
            <Check className="size-3.5 text-emerald-600" />
            {savedFlash ? "Saved!" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => setShowBackendModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111827] bg-[#F59E0B] px-3.5 py-1.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 active:translate-y-0"
          >
            <Database className="size-3.5" />
            Site Admin Options
          </button>
          <button
            type="button"
            onClick={() => exportStandaloneZip(siteTitle, sections, cmsOptions)}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-[#111827] bg-[#2563EB] px-4 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0"
          >
            <Download className="size-3.5" />
            Export ZIP
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-72 shrink-0 flex-col border-r-2 border-[#111827] bg-white p-4">
          <p className="text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">Block Library</p>

          <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-1">
            {SECTION_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  activeCategory === cat
                    ? "border border-[#111827] bg-[#2563EB] text-white shadow-[1px_1px_0px_#111827]"
                    : "text-[#111827] hover:bg-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-3 max-h-60 space-y-1.5 overflow-y-auto pr-1">
            {categoryBlocks.map(([type, def]) => (
              <button
                key={type}
                type="button"
                onClick={() => addSection(type)}
                className="flex w-full items-center justify-between rounded-xl border-2 border-[#111827] bg-white px-3 py-2 text-left text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                <span className="truncate">{def.label}</span>
                <Plus className="size-3.5 shrink-0 text-[#2563EB]" />
              </button>
            ))}
          </div>

          <p className="mt-5 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">Page Layers</p>
          <div className="mt-2 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                onClick={() => {
                  setSelectedId(sec.id);
                  setActiveTypoField(null);
                }}
                className={`flex cursor-pointer items-center justify-between rounded-xl border-2 px-2.5 py-2 text-xs transition ${
                  selectedId === sec.id
                    ? "border-[#111827] bg-[#F59E0B]/20 font-bold text-[#111827] shadow-[2px_2px_0px_#111827]"
                    : "border-slate-200 bg-[#F4F5F7] text-slate-700 hover:border-[#111827] hover:bg-white"
                }`}
              >
                <div className="min-w-0">
                  <span className="block truncate font-bold">{SECTION_REGISTRY[sec.type]?.label || sec.type}</span>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase">{SECTION_REGISTRY[sec.type]?.category}</span>
                </div>
                <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                  <button type="button" aria-label="Move up" onClick={() => moveSection(idx, -1)} className="rounded p-1 hover:bg-slate-200">
                    <ArrowUp className="size-3" />
                  </button>
                  <button type="button" aria-label="Move down" onClick={() => moveSection(idx, 1)} className="rounded p-1 hover:bg-slate-200">
                    <ArrowDown className="size-3" />
                  </button>
                  <button type="button" aria-label="Delete section" onClick={() => deleteSection(sec.id)} className="rounded p-1 text-[#EF4444] hover:bg-red-100">
                    <Trash2 className="size-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto bg-[#F4F5F7] p-6">
          <div
            className={`mx-auto overflow-hidden rounded-2xl border-2 border-[#111827] bg-white shadow-[6px_6px_0px_#111827] transition-all duration-300 ${
              viewport === "mobile" ? "@container w-[390px] max-w-full" : "@container max-w-6xl"
            }`}
          >
            <div className="flex h-9 items-center justify-between border-b-2 border-[#111827] bg-white px-4">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-[#2563EB]" />
                <span className="size-2.5 rounded-full bg-[#F59E0B]" />
                <span className="size-2.5 rounded-full bg-[#EF4444]" />
              </div>
              <span className="rounded-md border border-slate-200 bg-[#F4F5F7] px-3 py-0.5 text-[11px] font-semibold text-slate-600">
                {siteTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "preview"}.html
              </span>
              <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">{viewport}</span>
            </div>

            {sections.map((sec) => {
              const Comp = SECTION_REGISTRY[sec.type]?.component;
              if (!Comp) return null;
              const isSelected = selectedId === sec.id;
              return (
                <div
                  key={sec.id}
                  onClick={(e) => {
                    const anchor = e.target.closest?.('a[href^="#"]');
                    if (anchor) {
                      scrollToContact(e, anchor.getAttribute("href"));
                    }
                    setSelectedId(sec.id);
                  }}
                  className={`relative transition-all ${isSelected ? "ring-3 ring-[#2563EB] ring-inset" : ""}`}
                >
                  <div className="absolute top-3 right-3 z-30 flex gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setReplayMap((m) => ({ ...m, [sec.id]: (m[sec.id] || 0) + 1 }));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:bg-[#F59E0B]"
                    >
                      <Play className="size-3 fill-current" />
                      Replay
                    </button>
                  </div>
                  <StyledSectionWrapper props={sec.props}>
                    <Comp {...sec.props} replayKey={replayMap[sec.id] || 0} />
                  </StyledSectionWrapper>
                </div>
              );
            })}
          </div>
        </main>

        <aside className="w-80 shrink-0 overflow-y-auto border-l-2 border-[#111827] bg-white p-4">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#111827] pb-2.5">
                <h2 className="font-display text-sm font-extrabold text-[#111827]">
                  {SECTION_REGISTRY[selected.type]?.label}
                </h2>
                <span className="rounded-md border border-[#111827] bg-[#F59E0B] px-2 py-0.5 text-[10px] font-extrabold text-[#111827]">
                  EDITING
                </span>
              </div>

              {Object.entries(selected.props).map(([key, val]) => {
                if (typeof val !== "string" || HIDDEN_STRING_KEYS.has(key)) return null;
                const isImg = key.toLowerCase().includes("image");
                const fieldStyle = (selected.props.textStyles || {})[key] || {};
                const hasCustomStyle = Boolean(
                  fieldStyle.fontFamily || fieldStyle.fontWeight || fieldStyle.fontSize || fieldStyle.color
                );
                const isOpen = activeTypoField === key;

                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700 capitalize">{key}</label>
                      {!isImg && (
                        <button
                          type="button"
                          title="Edit Font, Weight, Size & Color"
                          onClick={() => setActiveTypoField(isOpen ? null : key)}
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-extrabold transition ${
                            isOpen || hasCustomStyle
                              ? "border-[#111827] bg-[#2563EB] text-white shadow-[1px_1px_0px_#111827]"
                              : "border-slate-300 bg-[#F4F5F7] text-[#111827] hover:border-[#111827]"
                          }`}
                        >
                          <Type className="size-3" />
                          Aa
                          {fieldStyle.color && (
                            <span
                              style={{ backgroundColor: fieldStyle.color }}
                              className="ml-0.5 size-2.5 rounded-full border border-white"
                            />
                          )}
                        </button>
                      )}
                    </div>

                    {isImg ? (
                      <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F4F5F7] p-2">
                        {val && (
                          <img
                            src={val}
                            alt={key}
                            className="h-20 w-full rounded-lg border border-[#111827] bg-white object-cover"
                          />
                        )}
                        <input
                          type="text"
                          placeholder="Paste image URL or upload below"
                          value={val}
                          onChange={(e) => updateProps(selected.id, { [key]: e.target.value })}
                          className="w-full rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1.5 text-xs text-[#111827]"
                        />
                        <div className="flex items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] hover:bg-blue-50">
                            <Upload className="size-3.5 text-[#2563EB]" />
                            Upload Image
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) readFileAsDataUrl(f, (dataUrl) => updateProps(selected.id, { [key]: dataUrl }));
                              }}
                            />
                          </label>
                          {val && (
                            <button
                              type="button"
                              onClick={() => updateProps(selected.id, { [key]: "" })}
                              className="text-[11px] font-bold text-[#EF4444] hover:underline"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <>
                        <textarea
                          rows={val.length > 50 ? 3 : 1}
                          value={val}
                          onChange={(e) => updateProps(selected.id, { [key]: e.target.value })}
                          className="w-full rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-2.5 py-1.5 text-xs text-[#111827] focus:bg-white focus:outline-none"
                        />

                        {isOpen && (
                          <div className="space-y-2.5 rounded-xl border-2 border-[#111827] bg-[#1E1E1E] p-3 text-white shadow-[3px_3px_0px_#111827]">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-white">Typography</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateFieldStyle(selected.id, key, {
                                    fontFamily: "",
                                    fontWeight: "",
                                    fontSize: "",
                                    color: "",
                                  })
                                }
                                className="text-[10px] font-semibold text-slate-400 hover:text-white"
                              >
                                Reset
                              </button>
                            </div>

                            <select
                              value={fieldStyle.fontFamily || ""}
                              onChange={(e) => updateFieldStyle(selected.id, key, { fontFamily: e.target.value })}
                              className="w-full rounded-lg border border-neutral-600 bg-neutral-800 px-2.5 py-1.5 text-xs font-medium text-white focus:border-blue-500 focus:outline-none"
                            >
                              {GOOGLE_FONTS.map((f) => (
                                <option key={f.label} value={f.value}>
                                  {f.label}
                                </option>
                              ))}
                            </select>

                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={fieldStyle.fontWeight || ""}
                                onChange={(e) => updateFieldStyle(selected.id, key, { fontWeight: e.target.value })}
                                className="rounded-lg border border-neutral-600 bg-neutral-800 px-2 py-1.5 text-xs font-medium text-white focus:border-blue-500 focus:outline-none"
                              >
                                <option value="">Weight: Auto</option>
                                {FONT_WEIGHTS.map((w) => (
                                  <option key={w.value} value={w.value}>
                                    {w.label}
                                  </option>
                                ))}
                              </select>

                              <div className="flex items-center rounded-lg border border-neutral-600 bg-neutral-800 px-2">
                                <input
                                  type="number"
                                  min="10"
                                  max="120"
                                  placeholder="48"
                                  value={fieldStyle.fontSize || ""}
                                  onChange={(e) => updateFieldStyle(selected.id, key, { fontSize: e.target.value })}
                                  className="w-full bg-transparent py-1.5 text-xs font-medium text-white focus:outline-none"
                                />
                                <span className="text-[10px] text-neutral-400">px</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-0.5">
                              <input
                                type="color"
                                value={fieldStyle.color || "#ffffff"}
                                onChange={(e) => updateFieldStyle(selected.id, key, { color: e.target.value })}
                                className="h-7 w-9 cursor-pointer rounded border border-neutral-600 bg-transparent"
                              />
                              <input
                                type="text"
                                placeholder="#FFFFFF"
                                value={fieldStyle.color || ""}
                                onChange={(e) => updateFieldStyle(selected.id, key, { color: e.target.value })}
                                className="flex-1 rounded-lg border border-neutral-600 bg-neutral-800 px-2 py-1 text-xs text-white focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}

              {Array.isArray(selected.props.stats) && (
                <div className="space-y-3 border-t-2 border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold text-[#111827] uppercase">Metrics / Stats</p>
                    <button
                      type="button"
                      onClick={() =>
                        updateProps(selected.id, {
                          stats: [
                            ...selected.props.stats,
                            { id: `st_${Date.now()}`, value: "99%", label: "New metric label" },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white shadow-[2px_2px_0px_#111827]"
                    >
                      <Plus className="size-3" />
                      Add Stat
                    </button>
                  </div>
                  {selected.props.stats.map((st, sIdx) => (
                    <div key={st.id || sIdx} className="space-y-1.5 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-slate-600">Stat #{sIdx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateProps(selected.id, {
                              stats: selected.props.stats.filter((_, i) => i !== sIdx),
                            })
                          }
                          className="text-[11px] font-bold text-[#EF4444] hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        value={st.value}
                        onChange={(e) => {
                          const next = [...selected.props.stats];
                          next[sIdx] = { ...st, value: e.target.value };
                          updateProps(selected.id, { stats: next });
                        }}
                        className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-xs font-bold text-[#111827]"
                      />
                      <input
                        type="text"
                        value={st.label}
                        onChange={(e) => {
                          const next = [...selected.props.stats];
                          next[sIdx] = { ...st, label: e.target.value };
                          updateProps(selected.id, { stats: next });
                        }}
                        className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-xs text-slate-700"
                      />
                    </div>
                  ))}
                </div>
              )}

              {listKey && (
                <div className="space-y-3 border-t-2 border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold text-[#111827] uppercase">{listKey}</p>
                    <button
                      type="button"
                      onClick={addListItem}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white shadow-[2px_2px_0px_#111827] hover:bg-blue-700"
                    >
                      <Plus className="size-3" />
                      Add Item
                    </button>
                  </div>

                  {selected.props[listKey].map((item, idx) => (
                    <div key={item.id || idx} className="space-y-1.5 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-slate-600">#{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeListItem(idx)}
                          className="text-[11px] font-bold text-[#EF4444] hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                      {"tag" in item && (
                        <input
                          type="text"
                          value={item.tag}
                          onChange={(e) => {
                            const next = [...selected.props[listKey]];
                            next[idx] = { ...item, tag: e.target.value };
                            updateProps(selected.id, { [listKey]: next });
                          }}
                          className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-[11px] font-bold text-[#2563EB]"
                        />
                      )}
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => {
                          const next = [...selected.props[listKey]];
                          next[idx] = { ...item, title: e.target.value };
                          updateProps(selected.id, { [listKey]: next });
                        }}
                        className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-xs font-semibold text-[#111827]"
                      />
                      {("description" in item || "detail" in item) && (
                        <textarea
                          rows={2}
                          value={"detail" in item ? item.detail : item.description}
                          onChange={(e) => {
                            const field = "detail" in item ? "detail" : "description";
                            const next = [...selected.props[listKey]];
                            next[idx] = { ...item, [field]: e.target.value };
                            updateProps(selected.id, { [listKey]: next });
                          }}
                          className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-xs text-slate-700"
                        />
                      )}
                      {"image" in item && (
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#111827] bg-white px-2 py-1 text-[11px] font-bold text-[#111827] hover:bg-blue-50">
                          <Upload className="size-3 text-[#2563EB]" />
                          Swap Image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                readFileAsDataUrl(f, (dataUrl) => {
                                  const next = [...selected.props[listKey]];
                                  next[idx] = { ...item, image: dataUrl };
                                  updateProps(selected.id, { [listKey]: next });
                                });
                              }
                            }}
                          />
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2 border-t-2 border-slate-200 pt-3">
                <p className="text-xs font-extrabold text-[#111827] uppercase">Section Background</p>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selected.props.bgColor || "#ffffff"}
                    onChange={(e) => updateProps(selected.id, { bgColor: e.target.value })}
                    className="h-8 w-10 cursor-pointer rounded-lg border-2 border-[#111827] bg-transparent"
                  />
                  <input
                    type="text"
                    value={selected.props.bgColor || ""}
                    onChange={(e) => updateProps(selected.id, { bgColor: e.target.value })}
                    className="flex-1 rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-2.5 py-1 text-xs font-semibold text-[#111827]"
                  />
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] hover:bg-blue-50">
                  <Upload className="size-3.5 text-[#2563EB]" />
                  Upload Background Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readFileAsDataUrl(f, (dataUrl) => updateProps(selected.id, { bgImage: dataUrl }));
                    }}
                  />
                </label>
                {selected.props.bgImage && (
                  <button
                    type="button"
                    onClick={() => updateProps(selected.id, { bgImage: "" })}
                    className="ml-2 text-xs font-bold text-[#EF4444] hover:underline"
                  >
                    Clear Image
                  </button>
                )}
              </div>

              {selected.props.animation && (
                <div className="space-y-2 border-t-2 border-slate-200 pt-3">
                  <p className="text-xs font-extrabold text-[#111827] uppercase">Section Animation</p>
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
                    <input
                      type="checkbox"
                      checked={Boolean(selected.props.animation.enabled)}
                      onChange={(e) =>
                        updateProps(selected.id, {
                          animation: { ...selected.props.animation, enabled: e.target.checked },
                        })
                      }
                    />
                    Enable GSAP Scroll/Entrance Motion
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-600">Duration (s)</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="3"
                        value={selected.props.animation.duration}
                        onChange={(e) =>
                          updateProps(selected.id, {
                            animation: { ...selected.props.animation, duration: Number(e.target.value) },
                          })
                        }
                        className="w-full rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-2 py-1 text-xs font-semibold text-[#111827]"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-600">Stagger (s)</span>
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        max="1"
                        value={selected.props.animation.stagger}
                        onChange={(e) =>
                          updateProps(selected.id, {
                            animation: { ...selected.props.animation, stagger: Number(e.target.value) },
                          })
                        }
                        className="w-full rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-2 py-1 text-xs font-semibold text-[#111827]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs font-medium text-slate-500">Click any section on the canvas or left panel to edit its content, images, background, and animations.</p>
          )}
        </aside>
      </div>

      {showBackendModal && (
        <div
          onClick={() => setShowBackendModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border-2 border-[#111827] bg-white p-6 text-[#111827] shadow-[6px_6px_0px_#111827]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Exported Site Admin Options</h3>
              <div className="flex gap-1">
                <span className="size-2.5 rounded-full bg-[#2563EB]" />
                <span className="size-2.5 rounded-full bg-[#F59E0B]" />
                <span className="size-2.5 rounded-full bg-[#EF4444]" />
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              When enabled, the produced site includes an optional admin drawer at{" "}
              <code className="rounded border border-slate-300 bg-[#F4F5F7] px-1.5 py-0.5 font-bold text-[#2563EB]">#admin</code> or{" "}
              <code className="rounded border border-slate-300 bg-[#F4F5F7] px-1.5 py-0.5 font-bold text-[#2563EB]">Ctrl+Shift+E</code>{" "}
              to edit text, change images, and add new images.
            </p>

            <label className="flex items-center gap-2 rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-3 py-2 text-xs font-bold text-[#111827]">
              <input
                type="checkbox"
                checked={cmsOptions.includeAdmin !== false}
                onChange={(e) => setCmsOptions({ ...cmsOptions, includeAdmin: e.target.checked })}
              />
              Include Optional Admin Page in Produced Site
            </label>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Admin Passcode (SHA-256 hashed on export)</label>
              <input
                type="text"
                value={cmsOptions.passcode}
                onChange={(e) => setCmsOptions({ ...cmsOptions, passcode: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1.5 text-xs font-semibold text-[#111827]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Optional Supabase Project URL</label>
              <input
                type="text"
                placeholder="https://xyzcompany.supabase.co"
                value={cmsOptions.supabaseUrl}
                onChange={(e) => setCmsOptions({ ...cmsOptions, supabaseUrl: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1.5 text-xs text-[#111827]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Optional Supabase Anon Key</label>
              <input
                type="text"
                placeholder="eyJhbGciOi..."
                value={cmsOptions.supabaseKey}
                onChange={(e) => setCmsOptions({ ...cmsOptions, supabaseKey: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1.5 text-xs text-[#111827]"
              />
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowBackendModal(false)}
                className="rounded-xl border-2 border-[#111827] bg-[#2563EB] px-4 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#111827] hover:bg-blue-700"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

