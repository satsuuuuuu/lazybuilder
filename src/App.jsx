import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Check,
  Database,
  Download,
  FolderKanban,
  Monitor,
  Play,
  Plus,
  Smartphone,
  Trash2, Undo2,
  Type,
  Upload,
} from "lucide-react";
import { SECTION_CATEGORIES, SECTION_REGISTRY } from "./sections";
import { exportStandaloneZip } from "./builder/exportSite";
import { compressImageFile } from "./utils/imageHelpers";
import { FONT_WEIGHTS, GOOGLE_FONTS } from "./utils/fontCatalog";
import { StyledSectionWrapper } from "./components/StyledSectionWrapper";
import { ProjectsMenuPage } from "./components/ProjectsMenuPage";
import { ConfirmModal } from "./components/ConfirmModal";
import { SectionImageControls } from "./components/SectionImageControls";
import { scrollToContact } from "./utils/scrollToContact";
import {
  BUTTON_ACTION_OPTIONS,
  getButtonActionConfig,
  getSectionAnchorId,
  isButtonPropKey,
  slugifySectionId,
  runConfiguredButtonAction,
} from "./utils/buttonActions";

const TEMPLATES = {
  acme: {
    name: "Acme Industries",
    sections: [
      {
        id: "n1",
        type: "hero_parallax",
        props: {
          ...SECTION_REGISTRY.hero_parallax.defaultProps,
          badge: "Acme Industries Inc.",
          title: "Precision Polyurethane, Rubber & Metal Fabrication",
          subtitle: "Custom-engineered QUARETHANE components built for demanding industrial operations.",
          ctaText: "Explore QUARETHANE",
        },
      },
      { id: "n2", type: "feature_highlights", props: { ...SECTION_REGISTRY.feature_highlights.defaultProps } },
      { id: "n3", type: "product_showcase", props: { ...SECTION_REGISTRY.product_showcase.defaultProps } },
      { id: "n4", type: "expandable_bars", props: { ...SECTION_REGISTRY.expandable_bars.defaultProps, heading: "What We Do?" } },
      {
        id: "n5",
        type: "marquee_footer",
        props: {
          ...SECTION_REGISTRY.marquee_footer.defaultProps,
          brandName: "Acme Industries Inc.",
          tagline: "Custom Polyurethane & Industrial Fabrication",
          marqueeTop: "POLYURETHANE • QUARETHANE • RUBBER MOLDING • METAL FABRICATION •",
          marqueeBottom: "PRECISION • DURABILITY • INDUSTRIAL SOLUTIONS • acme •",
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
      id: "proj_acme_default",
      name: "Acme Industries",
      sections: structuredClone(TEMPLATES.acme.sections),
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
  const [activeProjectId, setActiveProjectId] = useState(() => projects[0]?.id || "proj_acme_default");

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;
  const siteTitle = activeProject?.name || "Acme Industries";
  const sections = activeProject?.sections || [];

  const [activeCategory, setActiveCategory] = useState("Sections");
  const [viewport, setViewport] = useState("desktop");
  const [selectedId, setSelectedId] = useState(() => sections[0]?.id || null);
  const [replayMap, setReplayMap] = useState({});
  const [activeTypoField, setActiveTypoField] = useState(null);
  const [draggedLayerIdx, setDraggedLayerIdx] = useState(null);
  const [dragOverLayerIdx, setDragOverLayerIdx] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const layerRowRefs = useState(() => ({ current: [] }))[0];
  const [showBackendModal, setShowBackendModal] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
    const handleManualSave = () => {
    if (!activeProject) return;
    setConfirmState({
      title: "Save Project Changes?",
      message: `Save "${siteTitle}" and its ${sections.length} section(s) to local storage on this PC?`,
      confirmLabel: "Save Now",
      variant: "primary",
      onConfirm: () => {
        try {
          const updatedProj = { ...activeProject, updatedAt: Date.now() };
          const nextProjects = projects.map((p) => (p.id === activeProject.id ? updatedProj : p));
          setProjects(nextProjects);
          localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(nextProjects));
          setSavedFlash(true);
          setTimeout(() => setSavedFlash(false), 1600);
        } catch {}
        setConfirmState(null);
      },
    });
  };

  const [cmsOptions, setCmsOptions] = useState({
    passcode: "admin",
    includeAdmin: true,
    vercelProjectName: "",
    vercelDomain: "",
    web3FormsKey: "",
    web3FormsEmail: "",
    web3FormsSubject: "",
    supabaseUrl: "",
    supabaseKey: "",
    supabaseTable: "site_configs",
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

  useEffect(() => {
    const navWithLogo = sections.find(
      (s) => SECTION_REGISTRY[s.type]?.category === "Navbar" && typeof s.props?.logoImage === "string" && s.props.logoImage.trim()
    );
    const activeLogoHref = navWithLogo?.props?.logoImage?.trim() || "/logo.png";
    let linkEl = document.querySelector('link[rel="icon"]');
    if (!linkEl) {
      linkEl = document.createElement("link");
      linkEl.rel = "icon";
      document.head.appendChild(linkEl);
    }
    linkEl.href = activeLogoHref;
  }, [sections]);

  const setSiteTitle = (newName) => {
    if (!activeProject) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id ? { ...p, name: newName, updatedAt: Date.now() } : p
      )
    );
  };

  const setSections = (updater, recordHistory = true) => {
    if (!activeProject) return;
    const currentSecs = activeProject.sections || [];
    const nextSections = typeof updater === "function" ? updater(currentSecs) : updater;
    if (recordHistory && JSON.stringify(currentSecs) !== JSON.stringify(nextSections)) {
      setUndoStack((prev) => [...prev.slice(-29), structuredClone(currentSecs)]);
    }
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id ? { ...p, sections: nextSections, updatedAt: Date.now() } : p
      )
    );
  };

  const handleUndo = () => {
    if (!activeProject || undoStack.length === 0) return;
    const previousSecs = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setSections(previousSecs, false);
    setActiveTypoField(null);
    if (previousSecs.length > 0 && !previousSecs.some((s) => s.id === selectedId)) {
      setSelectedId(previousSecs[0].id);
    }
  };

  useEffect(() => {
    if (view !== "builder") return;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        const tag = document.activeElement?.tagName;
        const isEditable =
          tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
        if (!isEditable && undoStack.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view, undoStack, activeProjectId, selectedId]);

  const handleOpenProject = (id) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    setActiveProjectId(target.id);
    setSelectedId(target.sections?.[0]?.id || null);
    setActiveTypoField(null);
    setUndoStack([]);
    setView("builder");
  };

  const handleCreateProject = (name, presetKey) => {
    const preset = TEMPLATES[presetKey] || TEMPLATES.acme;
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

  const isNavbarSectionType = (secType) => {
    const entry = SECTION_REGISTRY?.[secType];
    return entry?.category === "Navbar" || String(secType || "").startsWith("navbar_");
  };

  const hasNavbar = sections.some((s) => isNavbarSectionType(s.type));

  const addSection = (type) => {
    const def = SECTION_REGISTRY[type];
    if (!def) return;
    if (
      isNavbarSectionType(type) &&
      sections.some((s) => isNavbarSectionType(s.type))
    ) {
      return;
    }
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
  const reorderSections = (fromIdx, toIdx) => {
    if (fromIdx === null || toIdx === null || fromIdx === toIdx) return;
    if (fromIdx < 0 || fromIdx >= sections.length || toIdx < 0 || toIdx >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setSections(copy);
  };

  const startLayerPointerDrag = (e, startIdx) => {
    if (e.button !== 0) return;
    if (e.target.closest("button")) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const sourceIdx = startIdx;
    let isDragging = false;
    let hoverIdx = startIdx;

    const findTargetIndex = (clientY) => {
      const els = (layerRowRefs.current || []).filter(Boolean);
      if (els.length === 0) return sourceIdx;
      for (let i = 0; i < els.length; i++) {
        const rect = els[i].getBoundingClientRect();
        if (clientY <= rect.bottom) {
          return i;
        }
      }
      return els.length - 1;
    };

    const cleanupDrag = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };

    const handlePointerMove = (moveEvt) => {
      if (moveEvt.buttons === 0) {
        if (isDragging && hoverIdx !== sourceIdx) {
          reorderSections(sourceIdx, hoverIdx);
        }
        cleanupDrag();
        setDraggedLayerIdx(null);
        setDragOverLayerIdx(null);
        return;
      }

      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;
      if (!isDragging && Math.hypot(dx, dy) > 4) {
        isDragging = true;
        hoverIdx = sourceIdx;
        setDraggedLayerIdx(sourceIdx);
        setDragOverLayerIdx(sourceIdx);
        document.body.style.userSelect = "none";
        document.body.style.cursor = "grabbing";
      }
      if (!isDragging) return;

      const target = findTargetIndex(moveEvt.clientY);
      hoverIdx = target;
      setDragOverLayerIdx(target);
    };

    const handlePointerUp = () => {
      if (isDragging && hoverIdx !== null && hoverIdx !== sourceIdx) {
        reorderSections(sourceIdx, hoverIdx);
      }
      cleanupDrag();
      setDraggedLayerIdx(null);
      setDragOverLayerIdx(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  const deleteSection = (id) => {
    const targetSec = sections.find((s) => s.id === id);
    const label = SECTION_REGISTRY[targetSec?.type]?.label || targetSec?.type || "this section";
    setConfirmState({
      title: "Delete Section?",
      message: `Remove "${label}" from "${siteTitle}"?`,
      confirmLabel: "Delete Section",
      variant: "trash",
      onConfirm: () => {
        setSections((prev) => prev.filter((s) => s.id !== id));
        if (selectedId === id) setSelectedId(null);
        setConfirmState(null);
      },
    });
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
            <option value="acme">Preset: acme</option>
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
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title={undoStack.length > 0 ? `Undo (${undoStack.length} step${undoStack.length > 1 ? "s" : ""}) - Ctrl+Z` : "Nothing to undo"}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111827] bg-white px-3 py-1.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-amber-50 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            <Undo2 className="size-3.5 text-[#111827]" />
            Undo{undoStack.length > 0 ? ` (${undoStack.length})` : ""}
          </button>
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
                    <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">Block Library</p>
            <button
              type="button"
              onClick={() => addSection(SECTION_REGISTRY.navbar_classic ? "navbar_classic" : Object.keys(SECTION_REGISTRY)[0])}
              className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-[#2563EB] px-2 py-1 text-[10px] font-extrabold text-white shadow-[1px_1px_0px_#111827] hover:bg-blue-700"
            >
              <Plus className="size-3" />
              Navigation Bar
            </button>
          </div>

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
            {categoryBlocks.map(([type, def]) => {
              const isNavItem = def.category === "Navbar" || String(type || "").startsWith("navbar_");
              const blocked = isNavItem && hasNavbar;
              return (
                <button
                  key={type}
                  type="button"
                  disabled={blocked}
                  title={blocked ? "Only one navbar is allowed per page" : def.label}
                  onClick={() => addSection(type)}
                  className={`flex w-full items-center justify-between rounded-xl border-2 border-[#111827] px-3 py-2 text-left text-xs font-bold transition ${
                    blocked
                      ? "cursor-not-allowed bg-slate-100 text-slate-400 opacity-70"
                      : "bg-white text-[#111827] shadow-[2px_2px_0px_#111827] hover:-translate-y-0.5 hover:bg-blue-50"
                  }`}
                >
                  <span className="truncate">
                    {blocked ? `${def.label} (Already Added)` : def.label}
                  </span>
                  {!blocked && <Plus className="size-3.5 shrink-0 text-[#2563EB]" />}
                </button>
              );
            })}
          </div>

          <p className="mt-5 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">Page Layers</p>
          <div className="mt-2 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                ref={(el) => {
                  layerRowRefs.current[idx] = el;
                }}
                onPointerDown={(e) => startLayerPointerDrag(e, idx)}
                onClick={() => {
                  setSelectedId(sec.id);
                  setActiveTypoField(null);
                }}
                style={{ touchAction: "none" }}
                className={`flex cursor-grab select-none items-center justify-between gap-1.5 rounded-xl border-2 px-2 py-2 text-xs transition active:cursor-grabbing ${
                  dragOverLayerIdx === idx && draggedLayerIdx !== null && draggedLayerIdx !== idx
                    ? "border-[#2563EB] ring-2 ring-[#2563EB]"
                    : ""
                } ${
                  draggedLayerIdx === idx ? "opacity-75 shadow-[3px_3px_0px_#2563EB]" : "opacity-100"
                } ${
                  selectedId === sec.id
                    ? "border-[#111827] bg-[#F59E0B]/20 font-bold text-[#111827] shadow-[2px_2px_0px_#111827]"
                    : "border-slate-200 bg-[#F4F5F7] text-slate-700 hover:border-[#111827] hover:bg-white"
                }`}
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <GripVertical className="size-3.5 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <span className="block truncate font-bold">{SECTION_REGISTRY[sec.type]?.label || sec.type}</span>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase">{SECTION_REGISTRY[sec.type]?.category}</span>
                  </div>
                </div>
                <div className="flex items-center gap-0.5" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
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

            {sections.map((sec, secIdx) => {
              const Comp = SECTION_REGISTRY[sec.type]?.component;
              if (!Comp) return null;
              const isSelected = selectedId === sec.id;
              const anchorId = getSectionAnchorId(sec, secIdx);
              return (
                <div
                  key={sec.id}
                  id={anchorId}
                  data-section-anchor={anchorId}
                  data-lb-section-id={sec.id}
                  onClick={(e) => {
                    const clickable = e.target.closest?.('a, button[type="button"], button:not([type="submit"])');
                    if (clickable && !clickable.closest("[data-lb-builder-ui]")) {
                      const labelText = (clickable.textContent || "").trim().toLowerCase();
                      const matchedBtnKey = Object.entries(sec.props || {}).find(
                        ([k, v]) => isButtonPropKey(k) && typeof v === "string" && v.trim() && labelText.includes(v.trim().toLowerCase())
                      )?.[0];
                      if (matchedBtnKey) {
                        runConfiguredButtonAction(e, sec.props, matchedBtnKey, sections);
                      } else {
                        const anchor = e.target.closest?.('a[href^="#"]');
                        if (anchor) {
                          const rawHref = (anchor.getAttribute("href") || "").trim();
                          const cleanId = rawHref.replace(/^#/, "");
                          if (cleanId === "top") {
                            e.preventDefault();
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          } else if (cleanId) {
                            const matchedSec = sections.find(
                              (s, i) =>
                                getSectionAnchorId(s, i) === cleanId ||
                                s.id === cleanId ||
                                s.type === cleanId
                            );
                            const targetEl =
                              document.getElementById(cleanId) ||
                              document.querySelector(`[data-section-anchor="${cleanId}"]`) ||
                              document.querySelector(`[data-lb-section-id="${cleanId}"]`) ||
                              (matchedSec
                                ? document.querySelector(`[data-lb-section-id="${cleanId}"]`)
                                : null);
                            if (targetEl) {
                              e.preventDefault();
                              targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                            } else {
                              scrollToContact(e, rawHref);
                            }
                          }
                        }
                      }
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
                  <StyledSectionWrapper props={sec.props} anchorId={anchorId}>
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

              <div className="space-y-1 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-extrabold tracking-wider text-[#111827] uppercase">
                    Section ID (#anchor)
                  </label>
                  <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#2563EB]">
                    #{getSectionAnchorId(selected, sections.findIndex((s) => s.id === selected.id))}
                  </span>
                </div>
                <input
                  type="text"
                  value={
                    typeof selected.props.sectionId === "string"
                      ? selected.props.sectionId
                      : getSectionAnchorId(selected, sections.findIndex((s) => s.id === selected.id))
                  }
                  onChange={(e) =>
                    updateProps(selected.id, { sectionId: slugifySectionId(e.target.value, "") })
                  }
                  placeholder="e.g. hero, services, contact"
                  className="w-full rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1 font-mono text-xs font-semibold text-[#111827]"
                />
              </div>

              <SectionImageControls section={selected} onUpdateProps={updateProps} />

              {Object.entries(selected.props).map(([key, val]) => {
                if (typeof val !== "string" || HIDDEN_STRING_KEYS.has(key) || key === "logoImage") return null;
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

                        {isButtonPropKey(key) && (() => {
                          const btnCfg = getButtonActionConfig(selected.props, key);
                          const updateBtnCfg = (patch) => {
                            const prevMap = selected.props.buttonActions && typeof selected.props.buttonActions === "object"
                              ? selected.props.buttonActions
                              : {};
                            updateProps(selected.id, {
                              buttonActions: {
                                ...prevMap,
                                [key]: { ...btnCfg, ...patch },
                              },
                            });
                          };
                          return (
                            <div className="mt-1.5 space-y-1.5 rounded-lg border border-slate-300 bg-slate-50 p-2">
                              <label className="block text-[10px] font-extrabold tracking-wider text-slate-600 uppercase">
                                Button Function
                              </label>
                              <select
                                value={btnCfg.action}
                                onChange={(e) => {
                                  const nextAction = e.target.value;
                                  const nextTarget =
                                    nextAction === "scroll_contact"
                                      ? "#contact"
                                      : nextAction === "scroll_top"
                                      ? "#top"
                                      : btnCfg.target;
                                  updateBtnCfg({ action: nextAction, target: nextTarget });
                                }}
                                className="w-full rounded-lg border border-[#111827] bg-white px-2 py-1 text-xs font-semibold text-[#111827]"
                              >
                                {BUTTON_ACTION_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              {btnCfg.action === "scroll_section" ? (
                                <select
                                  value={btnCfg.target}
                                  onChange={(e) => updateBtnCfg({ target: e.target.value })}
                                  className="w-full rounded-lg border border-[#111827] bg-white px-2 py-1 text-xs font-semibold text-[#111827]"
                                >
                                  <option value="">Select target section...</option>
                                  {sections.map((targetSec, tIdx) => {
                                    const anchor = getSectionAnchorId(targetSec, tIdx);
                                    const label = SECTION_REGISTRY[targetSec.type]?.label || targetSec.type;
                                    return (
                                      <option key={targetSec.id} value={`#${anchor}`}>
                                        {label} (#{anchor})
                                      </option>
                                    );
                                  })}
                                </select>
                              ) : (
                                btnCfg.action !== "scroll_top" && (
                                  <input
                                    type="text"
                                    value={btnCfg.target}
                                    onChange={(e) => updateBtnCfg({ target: e.target.value })}
                                    placeholder={
                                      btnCfg.action === "mailto"
                                        ? "hello@example.com"
                                        : btnCfg.action === "tel"
                                        ? "+639000000000"
                                        : "https://example.com or #contact"
                                    }
                                    className="w-full rounded-lg border border-[#111827] bg-white px-2 py-1 text-xs text-[#111827]"
                                  />
                                )
                              )}
                            </div>
                          );
                        })()}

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

                                                        {SECTION_REGISTRY[selected.type]?.category === "Navbar" && (
                <div className="space-y-2 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold tracking-wider text-[#111827] uppercase">
                      Navbar & Tab Logo
                    </span>
                    {selected.props.logoImage && (
                      <button
                        type="button"
                        onClick={() => updateProps(selected.id, { logoImage: "" })}
                        className="text-[10px] font-bold text-[#EF4444] hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {selected.props.logoImage && (
                    <img
                      src={selected.props.logoImage}
                      alt="Navbar logo preview"
                      className="h-12 w-full rounded-lg border border-slate-300 bg-white object-contain p-1"
                    />
                  )}
                  <input
                    type="text"
                    placeholder="Logo URL or upload below"
                    value={selected.props.logoImage || ""}
                    onChange={(e) => updateProps(selected.id, { logoImage: e.target.value })}
                    className="w-full rounded-lg border border-[#111827] bg-white px-2 py-1 text-xs text-[#111827]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1 text-[11px] font-bold text-[#111827] shadow-[1px_1px_0px_#111827] hover:bg-blue-50">
                    <Upload className="size-3 text-[#2563EB]" />
                    Upload Logo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          readFileAsDataUrl(file, (dataUrl) =>
                            updateProps(selected.id, { logoImage: dataUrl })
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              )}

                            {typeof selected.props.inHeroNav === "boolean" && (
                <label className="flex items-center justify-between rounded-xl border-2 border-[#111827] bg-[#F4F5F7] px-3 py-2 text-xs font-bold text-[#111827]">
                  <span>Built-in Hero Nav Bar</span>
                  <input
                    type="checkbox"
                    checked={selected.props.inHeroNav !== false}
                    onChange={(e) => updateProps(selected.id, { inHeroNav: e.target.checked })}
                  />
                </label>
              )}

              {typeof selected.props.stickyNav === "boolean" && (
                <label className="flex items-center justify-between rounded-xl border-2 border-[#111827] bg-[#F4F5F7] px-3 py-2 text-xs font-bold text-[#111827]">
                  <span>Follow on Scroll (Sticky)</span>
                  <input
                    type="checkbox"
                    checked={selected.props.stickyNav !== false}
                    onChange={(e) => updateProps(selected.id, { stickyNav: e.target.checked })}
                  />
                </label>
              )}

              {Array.isArray(selected.props.navItems) && (
                <div className="space-y-2.5 border-t-2 border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold text-[#111827] uppercase">Navigation Links</p>
                    <button
                      type="button"
                      onClick={() => {
                        const cur = selected.props.navItems || [];
                        updateProps(selected.id, {
                          navItems: [
                            ...cur,
                            { id: `nav_${Date.now()}`, label: `Link ${cur.length + 1}`, href: "#contact" },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white shadow-[2px_2px_0px_#111827] hover:bg-blue-700"
                    >
                      <Plus className="size-3" />
                      Add Link
                    </button>
                  </div>

                  {selected.props.navItems.map((navItem, nIdx) => (
                    <div
                      key={navItem.id || nIdx}
                      className="space-y-1.5 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-slate-600">Nav #{nIdx + 1}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Move link up"
                            onClick={() => {
                              if (nIdx === 0) return;
                              const next = [...selected.props.navItems];
                              [next[nIdx - 1], next[nIdx]] = [next[nIdx], next[nIdx - 1]];
                              updateProps(selected.id, { navItems: next });
                            }}
                            className="rounded p-0.5 hover:bg-slate-200"
                          >
                            <ArrowUp className="size-3" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move link down"
                            onClick={() => {
                              if (nIdx >= selected.props.navItems.length - 1) return;
                              const next = [...selected.props.navItems];
                              [next[nIdx + 1], next[nIdx]] = [next[nIdx], next[nIdx + 1]];
                              updateProps(selected.id, { navItems: next });
                            }}
                            className="rounded p-0.5 hover:bg-slate-200"
                          >
                            <ArrowDown className="size-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = selected.props.navItems.filter((_, i) => i !== nIdx);
                              updateProps(selected.id, { navItems: next });
                            }}
                            className="text-[11px] font-bold text-[#EF4444] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={navItem.label || ""}
                        placeholder="Link text (e.g. Pricing)"
                        onChange={(e) => {
                          const next = [...selected.props.navItems];
                          next[nIdx] = { ...navItem, label: e.target.value };
                          updateProps(selected.id, { navItems: next });
                        }}
                        className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-xs font-semibold text-[#111827]"
                      />

                      <select
                        value={navItem.href || ""}
                        onChange={(e) => {
                          const next = [...selected.props.navItems];
                          next[nIdx] = { ...navItem, href: e.target.value };
                          updateProps(selected.id, { navItems: next });
                        }}
                        className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-xs font-medium text-[#111827]"
                      >
                        <option value="#top">Top of Page (#top)</option>
                        <option value="#contact">Contact Section (#contact)</option>
                        {sections.map((targetSec, tIdx) => {
                          const anchor = getSectionAnchorId(targetSec, tIdx);
                          const label = SECTION_REGISTRY[targetSec.type]?.label || targetSec.type;
                          return (
                            <option key={targetSec.id} value={`#${anchor}`}>
                              {label} (#{anchor})
                            </option>
                          );
                        })}
                        {navItem.href &&
                          !navItem.href.startsWith("#") && (
                            <option value={navItem.href}>{navItem.href}</option>
                          )}
                      </select>

                      <input
                        type="text"
                        value={navItem.href || ""}
                        placeholder="#section-id or https://..."
                        onChange={(e) => {
                          const next = [...selected.props.navItems];
                          next[nIdx] = { ...navItem, href: e.target.value };
                          updateProps(selected.id, { navItems: next });
                        }}
                        className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-[11px] text-slate-700"
                      />
                    </div>
                  ))}
                </div>
              )}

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
            className="max-h-[88vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border-2 border-[#111827] bg-white p-6 text-[#111827] shadow-[6px_6px_0px_#111827]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Exported Site, Vercel, Web3Forms & DB Settings</h3>
              <div className="flex gap-1">
                <span className="size-2.5 rounded-full bg-[#2563EB]" />
                <span className="size-2.5 rounded-full bg-[#F59E0B]" />
                <span className="size-2.5 rounded-full bg-[#EF4444]" />
              </div>
            </div>

            <label className="flex items-center gap-2 rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-3 py-2 text-xs font-bold text-[#111827]">
              <input
                type="checkbox"
                checked={cmsOptions.includeAdmin !== false}
                onChange={(e) => setCmsOptions({ ...cmsOptions, includeAdmin: e.target.checked })}
              />
              Include Optional Admin Page (#admin / Ctrl+Shift+E) in Exported ZIP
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

            <div className="space-y-2 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-3">
              <p className="text-[11px] font-extrabold tracking-wider text-[#111827] uppercase">Vercel Connection</p>
              <input
                type="text"
                placeholder="Vercel Project Name (e.g. acme-web)"
                value={cmsOptions.vercelProjectName || ""}
                onChange={(e) => setCmsOptions({ ...cmsOptions, vercelProjectName: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-white px-3 py-1.5 text-xs text-[#111827]"
              />
              <input
                type="text"
                placeholder="Custom Domain (e.g. acme.aretian.dpdns.org)"
                value={cmsOptions.vercelDomain || ""}
                onChange={(e) => setCmsOptions({ ...cmsOptions, vercelDomain: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-white px-3 py-1.5 text-xs text-[#111827]"
              />
            </div>

            <div className="space-y-2 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-3">
              <p className="text-[11px] font-extrabold tracking-wider text-[#111827] uppercase">Web3Forms Contact Settings</p>
              <input
                type="text"
                placeholder="Web3Forms Access Key"
                value={cmsOptions.web3FormsKey || ""}
                onChange={(e) => setCmsOptions({ ...cmsOptions, web3FormsKey: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-white px-3 py-1.5 text-xs text-[#111827]"
              />
              <input
                type="text"
                placeholder="Default Subject Line"
                value={cmsOptions.web3FormsSubject || ""}
                onChange={(e) => setCmsOptions({ ...cmsOptions, web3FormsSubject: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-white px-3 py-1.5 text-xs text-[#111827]"
              />
            </div>

            <div className="space-y-2 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-3">
              <p className="text-[11px] font-extrabold tracking-wider text-[#111827] uppercase">Database (Supabase)</p>
              <input
                type="text"
                placeholder="Supabase Project URL (https://xyz.supabase.co)"
                value={cmsOptions.supabaseUrl || ""}
                onChange={(e) => setCmsOptions({ ...cmsOptions, supabaseUrl: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-white px-3 py-1.5 text-xs text-[#111827]"
              />
              <input
                type="text"
                placeholder="Supabase Anon Key"
                value={cmsOptions.supabaseKey || ""}
                onChange={(e) => setCmsOptions({ ...cmsOptions, supabaseKey: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-white px-3 py-1.5 text-xs text-[#111827]"
              />
              <input
                type="text"
                placeholder="Table Name (default: site_configs)"
                value={cmsOptions.supabaseTable || "site_configs"}
                onChange={(e) => setCmsOptions({ ...cmsOptions, supabaseTable: e.target.value })}
                className="w-full rounded-lg border-2 border-[#111827] bg-white px-3 py-1.5 text-xs text-[#111827]"
              />
            </div>

            <div className="flex justify-end pt-1">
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
      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
























