import { useEffect, useRef, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, Box, Check, CornerUpLeft, Database, Download, FolderKanban, GripVertical, Hand, Layers, LayoutGrid, LocateFixed, Minus, Monitor, MoveHorizontal, Play, Plus, Search, Shapes, Smartphone, Square, Strikethrough, Trash2, Type, Underline, Undo2, Upload, X } from "lucide-react";
import { SECTION_CATEGORIES, SECTION_REGISTRY } from "./sections";
import { exportStandaloneZip } from "./builder/exportSite";
import { compressImageFile } from "./utils/imageHelpers";
import { FONT_WEIGHTS, GOOGLE_FONTS } from "./utils/fontCatalog";
import { StyledSectionWrapper } from "./components/StyledSectionWrapper";
import { ProjectsMenuPage } from "./components/ProjectsMenuPage";
import { ConfirmModal } from "./components/ConfirmModal";
import { SectionImageControls } from "./components/SectionImageControls";
import { scrollToContact } from "./utils/scrollToContact";
import { getSectionAnchorId, isButtonPropKey, slugifySectionId, runConfiguredButtonAction } from "./utils/buttonActions";

const DEFAULT_SOLID_SWATCHES = [
  "#000000", "#4B5563", "#6B7280", "#9CA3AF", "#D1D5DB", "#E5E7EB", "#FFFFFF",
  "#EF4444", "#F97316", "#EC4899", "#E879F9", "#C084FC", "#A855F7", "#7C3AED",
  "#06B6D4", "#0EA5E9", "#38BDF8", "#3B82F6", "#2563EB", "#1D4ED8", "#1E3A8A",
  "#10B981", "#34D399", "#A3E635", "#FACC15", "#FBBF24", "#FB923C", "#EA580C",
];

const TEMPLATES = {
  acme: {
    name: "Acme Industries",
    sections: [
      { id: "n1", type: "hero_parallax", props: { ...SECTION_REGISTRY.hero_parallax.defaultProps, badge: "Acme Industries Inc.", title: "Precision Polyurethane, Rubber & Metal Fabrication", subtitle: "Custom-engineered QUARETHANE components built for demanding industrial operations.", ctaText: "Explore QUARETHANE" } },
      { id: "n2", type: "feature_highlights", props: { ...SECTION_REGISTRY.feature_highlights.defaultProps } },
      { id: "n3", type: "product_showcase", props: { ...SECTION_REGISTRY.product_showcase.defaultProps } },
      { id: "n4", type: "expandable_bars", props: { ...SECTION_REGISTRY.expandable_bars.defaultProps, heading: "What We Do?" } },
      { id: "n5", type: "marquee_footer", props: { ...SECTION_REGISTRY.marquee_footer.defaultProps, brandName: "Acme Industries Inc.", tagline: "Custom Polyurethane & Industrial Fabrication", marqueeTop: "POLYURETHANE • QUARETHANE • RUBBER MOLDING • METAL FABRICATION •", marqueeBottom: "PRECISION • DURABILITY • INDUSTRIAL SOLUTIONS • acme •" } },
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
  blank: { name: "Blank Canvas", sections: [] },
};

const STORAGE_PROJECTS_KEY = "lazybuilder_projects_v1";
const STORAGE_TRASH_KEY = "lazybuilder_trash_v1";
const HIDDEN_STRING_KEYS = new Set(["bgColor", "bgImage", "fontFamily", "textColor", "ctaHref", "accentColor"]);
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;

function readFileAsDataUrl(file, cb) { compressImageFile(file).then(cb); }

function createInitialProjects() {
  return [
    { id: "proj_acme_default", name: "Acme Industries", sections: structuredClone(TEMPLATES.acme.sections), updatedAt: Date.now() },
    { id: "proj_wireframes_default", name: "Wireframe Showcase", sections: structuredClone(TEMPLATES.industrial.sections), updatedAt: Date.now() - 3600 * 1000 },
  ];
}

export default function App() {
  const [projects, setProjects] = useState(() => {
    try { const raw = localStorage.getItem(STORAGE_PROJECTS_KEY); if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; } } catch {}
    return createInitialProjects();
  });
  const [trashedProjects, setTrashedProjects] = useState(() => {
    try { const raw = localStorage.getItem(STORAGE_TRASH_KEY); if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; } } catch {}
    return [];
  });
  const [view, setView] = useState("menu");
  const [activeProjectId, setActiveProjectId] = useState(() => projects[0]?.id || "proj_acme_default");
  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;
  const siteTitle = activeProject?.name || "Acme Industries";
  const sections = activeProject?.sections || [];

  const [activeLeftTab, setActiveLeftTab] = useState(null);
  const [activeCategory, setActiveCategory] = useState("Sections");
  const [viewport, setViewport] = useState("desktop");
  const [selectedId, setSelectedId] = useState(() => sections[0]?.id || null);
  const [selectedCanvasElId, setSelectedCanvasElId] = useState(null);
  const [selectedCanvasElIds, setSelectedCanvasElIds] = useState([]);
  const [colorPickerTarget, setColorPickerTarget] = useState(null);
  const [colorSearchQuery, setColorSearchQuery] = useState("");
  const [pillPopover, setPillPopover] = useState(null);

  const stageRef = useRef(null);
  const previewCardRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panToolActive, setPanToolActive] = useState(false);
  const [panModifierHeld, setPanModifierHeld] = useState(false);
  const [isPanningStage, setIsPanningStage] = useState(false);
  const panDragRef = useRef(null);
  const suppressNextClickRef = useRef(false);

  const isPanReady = panToolActive || panModifierHeld;

  const clampZoom = (val) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(val * 100) / 100));

  const handleCenterCanvas = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (stageRef.current) {
      stageRef.current.scrollTo({ left: 0, top: 0, behavior: "smooth" });
    }
  };

  const stepZoom = (delta) => {
    setZoom((prev) => clampZoom(prev + delta));
  };

  useEffect(() => {
    if (view !== "builder") return;
    const onWindowWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      if (stageRef.current && stageRef.current.contains(e.target)) {
        const delta = e.deltaY < 0 ? 0.1 : -0.1;
        setZoom((prev) => clampZoom(prev + delta));
      }
    };
    window.addEventListener("wheel", onWindowWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWindowWheel);
  }, [view]);

  useEffect(() => {
    if (view !== "builder") return;
    const isEditableTarget = (target) =>
      Boolean(
        target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable ||
            target.closest?.('[contenteditable="true"]'))
      );

    const onKeyDown = (e) => {
      const editable = isEditableTarget(e.target);
      if (editable) {
        setPanModifierHeld(false);
        return;
      }
      if (e.code === "Space") {
        setPanModifierHeld(true);
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "=" || e.key === "+" || e.key === "-" || e.key === "0")) {
        e.preventDefault();
        if (e.key === "=" || e.key === "+") setZoom((z) => clampZoom(z + 0.1));
        else if (e.key === "-") setZoom((z) => clampZoom(z - 0.1));
        else if (e.key === "0") handleCenterCanvas();
      }
    };

    const onKeyUp = (e) => {
      if (e.code === "Space") {
        setPanModifierHeld(false);
      }
    };

    const onBlur = () => {
      setPanModifierHeld(false);
    };

    window.addEventListener("keydown", onKeyDown, { capture: true });
    window.addEventListener("keyup", onKeyUp, { capture: true });
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown, { capture: true });
      window.removeEventListener("keyup", onKeyUp, { capture: true });
      window.removeEventListener("blur", onBlur);
    };
  }, [view]);

  const handleStagePointerDown = (e) => {
    if (e.target.closest?.("[data-lb-stage-hud]")) return;
    const isMiddleButton = e.button === 1;
    const isCtrlLeftHold = e.button === 0 && e.ctrlKey;
    const isPanGesture = (panToolActive || panModifierHeld || isCtrlLeftHold) && e.button === 0;
    if (!isMiddleButton && !isPanGesture) return;

    e.preventDefault();
    e.stopPropagation();
    let moved = false;
    setIsPanningStage(true);
    document.body.style.userSelect = "none";
    document.body.style.cursor = "grabbing";
    panDragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };

    const onMove = (moveEvt) => {
      if (!panDragRef.current) return;
      const dx = moveEvt.clientX - panDragRef.current.startX;
      const dy = moveEvt.clientY - panDragRef.current.startY;
      if (Math.hypot(dx, dy) > 2) moved = true;
      setPan({
        x: Math.round(panDragRef.current.origX + dx),
        y: Math.round(panDragRef.current.origY + dy),
      });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      panDragRef.current = null;
      setIsPanningStage(false);
      if (moved) {
        suppressNextClickRef.current = true;
        setTimeout(() => { suppressNextClickRef.current = false; }, 0);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  useEffect(() => {
    setColorPickerTarget(null);
    setPillPopover(null);
  }, [selectedId, selectedCanvasElId, selectedCanvasElIds]);

  useEffect(() => {
    if (view !== "builder") return;
    const onKeyDown = (e) => {
      if (e.key !== "Backspace" && e.key !== "Delete") return;
      const target = e.target;
      const isEditable = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable || target.closest?.('[contenteditable="true"]'));
      if (isEditable) return;
      const currentSelected = sections.find((s) => s.id === selectedId) || null;
      if (!currentSelected || currentSelected.type !== "blank_canvas") return;
      const els = Array.isArray(currentSelected.props?.elements) ? currentSelected.props.elements : [];
      const idsToRemove = Array.isArray(selectedCanvasElIds) && selectedCanvasElIds.length > 0 ? selectedCanvasElIds : selectedCanvasElId ? [selectedCanvasElId] : [];
      if (idsToRemove.length === 0) return;
      e.preventDefault();
      updateProps(currentSelected.id, { elements: els.filter((item) => !idsToRemove.includes(item.id)) });
      setSelectedCanvasElIds([]); setSelectedCanvasElId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view, sections, selectedId, selectedCanvasElId, selectedCanvasElIds]);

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
          const nextProjects = projects.map((p) => (p.id === activeProject.id ? { ...activeProject, updatedAt: Date.now() } : p));
          setProjects(nextProjects);
          localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(nextProjects));
          setSavedFlash(true);
          setTimeout(() => setSavedFlash(false), 1600);
        } catch {}
        setConfirmState(null);
      },
    });
  };

  const [cmsOptions, setCmsOptions] = useState({ passcode: "admin", includeAdmin: true, vercelProjectName: "", vercelDomain: "", web3FormsKey: "", web3FormsEmail: "", web3FormsSubject: "", supabaseUrl: "", supabaseKey: "", supabaseTable: "site_configs" });

  useEffect(() => { try { localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects)); } catch {} }, [projects]);
  useEffect(() => { try { localStorage.setItem(STORAGE_TRASH_KEY, JSON.stringify(trashedProjects)); } catch {} }, [trashedProjects]);

  useEffect(() => {
    const navWithLogo = sections.find((s) => SECTION_REGISTRY[s.type]?.category === "Navbar" && typeof s.props?.logoImage === "string" && s.props.logoImage.trim());
    const activeLogoHref = navWithLogo?.props?.logoImage?.trim() || "/logo.png";
    let linkEl = document.querySelector('link[rel="icon"]');
    if (!linkEl) { linkEl = document.createElement("link"); linkEl.rel = "icon"; document.head.appendChild(linkEl); }
    linkEl.href = activeLogoHref;
  }, [sections]);

  const setSiteTitle = (newName) => { if (activeProject) setProjects((prev) => prev.map((p) => (p.id === activeProject.id ? { ...p, name: newName, updatedAt: Date.now() } : p))); };

  const setSections = (updater, recordHistory = true) => {
    if (!activeProject) return;
    const currentSecs = activeProject.sections || [];
    const nextSections = typeof updater === "function" ? updater(currentSecs) : updater;
    if (recordHistory && JSON.stringify(currentSecs) !== JSON.stringify(nextSections)) setUndoStack((prev) => [...prev.slice(-29), structuredClone(currentSecs)]);
    setProjects((prev) => prev.map((p) => (p.id === activeProject.id ? { ...p, sections: nextSections, updatedAt: Date.now() } : p)));
  };

  const handleUndo = () => {
    if (!activeProject || undoStack.length === 0) return;
    const previousSecs = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setSections(previousSecs, false);
    setActiveTypoField(null);
    if (previousSecs.length > 0 && !previousSecs.some((s) => s.id === selectedId)) setSelectedId(previousSecs[0].id);
  };

  useEffect(() => {
    if (view !== "builder") return;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        const tag = document.activeElement?.tagName;
        const isEditable = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
        if (!isEditable && undoStack.length > 0) { e.preventDefault(); handleUndo(); }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view, undoStack, activeProjectId, selectedId]);

  const handleOpenProject = (id) => { const target = projects.find((p) => p.id === id); if (!target) return; setActiveProjectId(target.id); setSelectedId(target.sections?.[0]?.id || null); setActiveTypoField(null); setUndoStack([]); setActiveLeftTab(null); setZoom(1); setPan({ x: 0, y: 0 }); setView("builder"); };
  const handleCreateProject = (name, presetKey) => { const preset = TEMPLATES[presetKey] || TEMPLATES.acme; const clonedSections = structuredClone(preset.sections); const created = { id: `proj_${Date.now()}`, name, sections: clonedSections, updatedAt: Date.now() }; setProjects((prev) => [created, ...prev]); setActiveProjectId(created.id); setSelectedId(clonedSections[0]?.id || null); setActiveTypoField(null); setActiveLeftTab(null); setZoom(1); setPan({ x: 0, y: 0 }); setView("builder"); };
  const handleDuplicateProject = (id) => { const src = projects.find((p) => p.id === id); if (!src) return; setProjects((prev) => [{ id: `proj_${Date.now()}`, name: `${src.name} (Copy)`, sections: structuredClone(src.sections || []), updatedAt: Date.now() }, ...prev]); };
  const handleRenameProject = (id, newName) => { setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, name: newName, updatedAt: Date.now() } : p))); };
  const handleMoveToTrash = (id) => { const target = projects.find((p) => p.id === id); if (!target) return; const remaining = projects.filter((p) => p.id !== id); setProjects(remaining); setTrashedProjects((prev) => [{ ...target, trashedAt: Date.now() }, ...prev]); if (activeProjectId === id) setActiveProjectId(remaining[0]?.id || null); };
  const handleRestoreProject = (id) => { const target = trashedProjects.find((p) => p.id === id); if (!target) return; const { trashedAt, ...cleanProj } = target; setTrashedProjects((prev) => prev.filter((p) => p.id !== id)); setProjects((prev) => [{ ...cleanProj, updatedAt: Date.now() }, ...prev]); if (!activeProjectId) setActiveProjectId(cleanProj.id); };
  const handleDeleteForever = (id) => { setTrashedProjects((prev) => prev.filter((p) => p.id !== id)); };
  const handleEmptyTrash = () => { setTrashedProjects([]); };

  if (view === "menu") {
    return <ProjectsMenuPage projects={projects} trashedProjects={trashedProjects} onOpenProject={handleOpenProject} onCreateProject={handleCreateProject} onDuplicateProject={handleDuplicateProject} onRenameProject={handleRenameProject} onMoveToTrash={handleMoveToTrash} onRestoreProject={handleRestoreProject} onDeleteForever={handleDeleteForever} onEmptyTrash={handleEmptyTrash} />;
  }

  const selected = sections.find((s) => s.id === selectedId) || null;
  const updateProps = (id, patch) => { setSections((prev) => prev.map((sec) => (sec.id === id ? { ...sec, props: { ...sec.props, ...patch } } : sec))); };
  const updateFieldStyle = (secId, fieldKey, stylePatch) => { const sec = sections.find((s) => s.id === secId); if (!sec) return; updateProps(secId, { textStyles: { ...(sec.props.textStyles || {}), [fieldKey]: { ...((sec.props.textStyles || {})[fieldKey] || {}), ...stylePatch } } }); };
  const isNavbarSectionType = (secType) => SECTION_REGISTRY?.[secType]?.category === "Navbar" || String(secType || "").startsWith("navbar_");
  const hasNavbar = sections.some((s) => isNavbarSectionType(s.type));

  const addSection = (type) => {
    const def = SECTION_REGISTRY[type];
    if (!def || (isNavbarSectionType(type) && sections.some((s) => isNavbarSectionType(s.type)))) return;
    const newId = `sec_${Date.now()}`;
    setSections((prev) => [...prev, { id: newId, type, props: structuredClone(def.defaultProps) }]);
    setSelectedId(newId); setActiveTypoField(null);
    return newId;
  };

  const addCanvasObject = (kind) => {
    let targetSec = selected?.type === "blank_canvas" ? selected : sections.find((s) => s.type === "blank_canvas");
    if (!targetSec) {
      const def = SECTION_REGISTRY.blank_canvas;
      if (!def) return;
      const newSecId = `sec_${Date.now()}`;
      targetSec = { id: newSecId, type: "blank_canvas", props: structuredClone(def.defaultProps) };
      setSections((prev) => [...prev, targetSec]);
      setSelectedId(newSecId);
    } else if (selected?.id !== targetSec.id) {
      setSelectedId(targetSec.id);
    }

    const els = Array.isArray(targetSec.props?.elements) ? targetSec.props.elements : [];
    const idx = els.length + 1, newId = `el_${Date.now()}_${idx}`;
    const map = {
      text: { id: newId, kind: "text", text: "Editable Text", x: 18, y: 18, width: 280, height: 0, fontSize: 28, textColor: "#111827", fillColor: "transparent", borderColor: "#111827", borderWidth: 0, borderStyle: "none", radius: 8, opacity: 1 },
      image: { id: newId, kind: "image", label: `Image ${idx}`, image: "", x: 24, y: 20, width: 220, height: 160, radius: 12, opacity: 1, clippedShapeKind: "" },
      circle: { id: newId, kind: "circle", x: 35, y: 25, width: 140, height: 140, fillColor: "#2563EB", borderColor: "#111827", borderWidth: 2, borderStyle: "solid", radius: 9999, opacity: 1 },
      triangle: { id: newId, kind: "triangle", x: 28, y: 22, width: 150, height: 135, fillColor: "#10B981", borderColor: "#111827", borderWidth: 2, borderStyle: "solid", radius: 0, sides: 3, opacity: 1 },
      diamond: { id: newId, kind: "diamond", x: 42, y: 24, width: 140, height: 140, fillColor: "#8B5CF6", borderColor: "#111827", borderWidth: 2, borderStyle: "solid", radius: 0, sides: 4, opacity: 1 },
      pill: { id: newId, kind: "pill", x: 20, y: 35, width: 210, height: 56, fillColor: "#EC4899", borderColor: "#111827", borderWidth: 2, borderStyle: "solid", radius: 9999, opacity: 1 },
      line: { id: newId, kind: "line", x: 20, y: 50, width: 240, height: 14, fillColor: "#111827", borderColor: "#111827", borderWidth: 0, borderStyle: "none", radius: 9999, opacity: 1 },
      rect: { id: newId, kind: "rect", x: 22, y: 22, width: 180, height: 120, fillColor: "#F59E0B", borderColor: "#111827", borderWidth: 2, borderStyle: "solid", radius: 14, sides: 4, opacity: 1 },
    };
    setSections((prev) => prev.map((sec) => (sec.id === targetSec.id ? { ...sec, props: { ...sec.props, elements: [...els, map[kind] || map.rect] } } : sec)));
    setSelectedCanvasElIds([newId]); setSelectedCanvasElId(newId);
  };

  const moveSection = (idx, dir) => { const target = idx + dir; if (target < 0 || target >= sections.length) return; const copy = [...sections]; [copy[idx], copy[target]] = [copy[target], copy[idx]]; setSections(copy); };
  const reorderSections = (fromIdx, toIdx) => { if (fromIdx === null || toIdx === null || fromIdx === toIdx) return; const copy = [...sections]; const [moved] = copy.splice(fromIdx, 1); copy.splice(toIdx, 0, moved); setSections(copy); };

  const startLayerPointerDrag = (e, startIdx) => {
    if (e.button !== 0 || e.target.closest("button")) return;
    const startX = e.clientX, startY = e.clientY, sourceIdx = startIdx;
    let isDragging = false, hoverIdx = startIdx;
    const findTargetIndex = (clientY) => {
      const els = (layerRowRefs.current || []).filter(Boolean);
      if (els.length === 0) return sourceIdx;
      for (let i = 0; i < els.length; i++) { if (clientY <= els[i].getBoundingClientRect().bottom) return i; }
      return els.length - 1;
    };
    const cleanupDrag = () => { window.removeEventListener("pointermove", handlePointerMove); window.removeEventListener("pointerup", handlePointerUp); window.removeEventListener("pointercancel", handlePointerUp); document.body.style.userSelect = ""; document.body.style.cursor = ""; };
    const handlePointerMove = (moveEvt) => {
      if (moveEvt.buttons === 0) { if (isDragging && hoverIdx !== sourceIdx) reorderSections(sourceIdx, hoverIdx); cleanupDrag(); setDraggedLayerIdx(null); setDragOverLayerIdx(null); return; }
      if (!isDragging && Math.hypot(moveEvt.clientX - startX, moveEvt.clientY - startY) > 4) { isDragging = true; hoverIdx = sourceIdx; setDraggedLayerIdx(sourceIdx); setDragOverLayerIdx(sourceIdx); document.body.style.userSelect = "none"; document.body.style.cursor = "grabbing"; }
      if (!isDragging) return;
      hoverIdx = findTargetIndex(moveEvt.clientY); setDragOverLayerIdx(hoverIdx);
    };
    const handlePointerUp = () => { if (isDragging && hoverIdx !== null && hoverIdx !== sourceIdx) reorderSections(sourceIdx, hoverIdx); cleanupDrag(); setDraggedLayerIdx(null); setDragOverLayerIdx(null); };
    window.addEventListener("pointermove", handlePointerMove); window.addEventListener("pointerup", handlePointerUp); window.addEventListener("pointercancel", handlePointerUp);
  };

  const deleteSection = (id) => {
    const targetSec = sections.find((s) => s.id === id);
    setConfirmState({
      title: "Delete Section?",
      message: `Remove "${SECTION_REGISTRY[targetSec?.type]?.label || targetSec?.type || "this section"}" from "${siteTitle}"?`,
      confirmLabel: "Delete Section",
      variant: "trash",
      onConfirm: () => { setSections((prev) => prev.filter((s) => s.id !== id)); if (selectedId === id) setSelectedId(null); setConfirmState(null); },
    });
  };

  const categoryBlocks = Object.entries(SECTION_REGISTRY).filter(([type, def]) => def.category === activeCategory && type !== "blank_canvas");
  const listKey = selected ? (Array.isArray(selected.props.cards) ? "cards" : Array.isArray(selected.props.slides) ? "slides" : Array.isArray(selected.props.items) ? "items" : null) : null;
  const addListItem = () => { if (!selected || !listKey) return; const arr = selected.props[listKey]; const tpl = arr[0] || { title: "New Item", description: "Item description", image: "" }; updateProps(selected.id, { [listKey]: [...arr, { ...structuredClone(tpl), id: `item_${Date.now()}`, title: `New ${tpl.title || "Item"}` }] }); };
  const removeListItem = (idx) => { if (!selected || !listKey) return; updateProps(selected.id, { [listKey]: selected.props[listKey].filter((_, i) => i !== idx) }); };

  const activeBlankCanvas = selected?.type === "blank_canvas" ? selected : sections.find((s) => s.type === "blank_canvas") || null;

  const activeCanvasEls = selected?.type === "blank_canvas" && Array.isArray(selected.props?.elements) ? selected.props.elements : [];
  const activeCanvasEl = activeCanvasEls.find((item) => item.id === selectedCanvasElId) || null;
  const isTextCanvasEl = activeCanvasEl && (activeCanvasEl.kind || "text") === "text";

  const patchCanvasEl = (elId, patch) => {
    if (!selected || selected.type !== "blank_canvas") return;
    updateProps(selected.id, { elements: activeCanvasEls.map((item) => (item.id === elId ? { ...item, ...patch } : item)) });
  };
  const removeCanvasEl = (elId) => {
    if (!selected || selected.type !== "blank_canvas") return;
    updateProps(selected.id, { elements: activeCanvasEls.filter((item) => item.id !== elId) });
    if (selectedCanvasElId === elId) setSelectedCanvasElId(null);
    setSelectedCanvasElIds((prev) => prev.filter((id) => id !== elId));
  };

  const cycleTextCase = (el) => {
    const raw = typeof el.text === "string" ? el.text : "";
    const cur = el.textCase || "none";
    const nextCase = cur === "none" ? "uppercase" : cur === "uppercase" ? "capitalize" : "none";
    const nextText = !raw
      ? raw
      : nextCase === "uppercase"
      ? raw.toUpperCase()
      : nextCase === "capitalize"
      ? raw.replace(/\b\w+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      : raw;
    patchCanvasEl(el.id, { textCase: nextCase, textTransform: nextCase === "uppercase" ? "uppercase" : "none", text: nextText });
  };

  const leftNavItems = [
    { id: "sections", label: "Sections", icon: LayoutGrid },
    { id: "elements", label: "Elements", icon: Shapes },
    { id: "layers", label: "Layers", icon: Layers, badge: sections.length },
    { id: "objects", label: "Objects", icon: Box, badge: activeBlankCanvas && Array.isArray(activeBlankCanvas.props?.elements) ? activeBlankCanvas.props.elements.length : 0 },
  ];

  const toggleLeftTab = (tabId) => setActiveLeftTab((prev) => (prev === tabId ? null : tabId));

  const renderRightColorDrawer = () => {
    if (!colorPickerTarget || selected?.type !== "blank_canvas") return null;
    const els = Array.isArray(selected.props.elements) ? selected.props.elements : [];
    const targetIds = selectedCanvasElIds.length > 0 ? selectedCanvasElIds : selectedCanvasElId ? [selectedCanvasElId] : [];
    if (targetIds.length === 0) return null;

    const primaryEl = els.find((it) => it.id === selectedCanvasElId) || els.find((it) => targetIds.includes(it.id));
    const currentHex = colorPickerTarget === "textColor" ? primaryEl?.textColor || "#111827" : colorPickerTarget === "borderColor" ? (primaryEl?.borderColor && primaryEl.borderColor !== "transparent" ? primaryEl.borderColor : "#111827") : (primaryEl?.fillColor && primaryEl.fillColor !== "transparent" ? primaryEl.fillColor : "#2563EB");

    const applyColorToTargets = (hexVal) => {
      updateProps(selected.id, {
        elements: els.map((item) => {
          if (!targetIds.includes(item.id)) return item;
          if (colorPickerTarget === "textColor") return { ...item, textColor: hexVal };
          if (colorPickerTarget === "borderColor") return { ...item, borderColor: hexVal, borderStyle: item.borderStyle === "none" || !item.borderStyle ? "solid" : item.borderStyle, borderWidth: item.borderWidth && Number(item.borderWidth) > 0 ? item.borderWidth : 2 };
          return { ...item, fillColor: hexVal };
        }),
      });
    };

    const designColors = Array.from(new Set([selected.props.bgColor, ...els.flatMap((it) => [it.textColor, it.fillColor, it.borderColor])].filter((c) => typeof c === "string" && c && c !== "transparent")));
    const filteredSwatches = colorSearchQuery.trim() ? DEFAULT_SOLID_SWATCHES.filter((s) => s.toLowerCase().includes(colorSearchQuery.trim().toLowerCase())) : DEFAULT_SOLID_SWATCHES;
    const drawerTitle = colorPickerTarget === "textColor" ? "Text color" : colorPickerTarget === "borderColor" ? "Border color" : "Color";

    return (
      <div className="mb-4 space-y-3 rounded-2xl border-2 border-[#111827] bg-white p-3.5 shadow-[4px_4px_0px_#111827]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h3 className="text-xs font-extrabold text-slate-900">{drawerTitle}</h3>
          <button type="button" aria-label="Close color panel" onClick={() => setColorPickerTarget(null)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><X className="size-4" /></button>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
          <input type="text" value={colorSearchQuery} onChange={(e) => setColorSearchQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && /^#[0-9a-fA-F]{3,8}$/.test(colorSearchQuery.trim())) applyColorToTargets(colorSearchQuery.trim()); }} placeholder='Try "blue" or "#00c4cc"' className="w-full rounded-xl border border-slate-300 bg-white py-1.5 pr-2.5 pl-8 text-xs text-slate-800 focus:border-[#7C3AED] focus:outline-none" />
        </div>
        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold text-slate-700">{colorPickerTarget === "textColor" ? "Text colors" : "Object colors"}</span>
          <div className="flex items-center gap-2">
            <label title="Custom color" style={{ background: "conic-gradient(#ef4444, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ec4899, #ef4444)" }} className="relative flex size-7 cursor-pointer items-center justify-center rounded-full border border-slate-200">
              <span className="flex size-3.5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-slate-800">+</span>
              <input type="color" value={currentHex.startsWith("#") && currentHex.length === 7 ? currentHex : "#2563EB"} onChange={(e) => applyColorToTargets(e.target.value)} className="sr-only" />
            </label>
            <button type="button" title="Transparent / No fill" onClick={() => applyColorToTargets("transparent")} className="flex size-7 items-center justify-center rounded-full border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-50">?</button>
            <button type="button" title="Current color" onClick={() => applyColorToTargets(currentHex)} style={{ backgroundColor: currentHex }} className="size-7 rounded-full border-2 border-[#7C3AED]" />
          </div>
        </div>
        {designColors.length > 0 && (
          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-slate-700">Colors in this design</span>
            <div className="flex flex-wrap gap-1.5">
              {designColors.map((hex) => <button key={hex} type="button" title={hex} onClick={() => applyColorToTargets(hex)} style={{ backgroundColor: hex }} className="size-6 rounded-full border border-slate-300 transition hover:scale-110" />)}
            </div>
          </div>
        )}
        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold text-slate-700">Default solid colors</span>
          <div className="grid grid-cols-7 gap-1.5">
            {filteredSwatches.map((hex) => <button key={hex} type="button" title={hex} onClick={() => applyColorToTargets(hex)} style={{ backgroundColor: hex }} className={`size-6 rounded-full border transition hover:scale-110 ${currentHex.toLowerCase() === hex.toLowerCase() ? "border-2 border-[#7C3AED] ring-1 ring-[#7C3AED]" : "border-slate-200"}`} />)}
          </div>
        </div>
      </div>
    );
  };

  const activeBorderStyle = activeCanvasEl?.borderStyle || (Number(activeCanvasEl?.borderWidth) > 0 ? "solid" : "none");
  const activeStrokeWeight = Number(activeCanvasEl?.borderWidth ?? (activeBorderStyle === "none" ? 0 : 2));
  const activeCornerRadius = Number(activeCanvasEl?.radius ?? 0);
  const activeSides = Number(activeCanvasEl?.sides ?? (activeCanvasEl?.kind === "triangle" ? 3 : 4));

  return (
    <div className="flex h-screen flex-col bg-[#F4F5F7] text-[#111827]">
      <header className="flex h-16 shrink-0 items-center justify-between border-b-2 border-[#111827] bg-white px-5">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setView("menu")} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1.5 text-xs font-extrabold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50"><FolderKanban className="size-3.5 text-[#2563EB]" />Projects</button>
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="LAzy builder logo" className="h-9 w-9 rounded-lg border-2 border-[#111827] bg-white object-contain p-0.5 shadow-[2px_2px_0px_#111827]" />
            <div className="hidden leading-none xl:block">
              <span className="font-display text-base font-extrabold tracking-tight text-[#111827]">LAzy <span className="font-medium text-slate-400">builder</span></span>
              <span className="mt-0.5 block text-[9px] font-bold tracking-[0.18em] text-slate-500 uppercase">Website Made Easy</span>
            </div>
          </div>
          <input type="text" value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} aria-label="Website Title" className="w-40 rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1.5 text-xs font-semibold text-[#111827] focus:bg-white focus:outline-none" />
          <select aria-label="Load Preset" defaultValue="" onChange={(e) => { const tpl = TEMPLATES[e.target.value]; if (tpl) { const cloned = structuredClone(tpl.sections); setSections(cloned); setSelectedId(cloned[0]?.id || null); setActiveTypoField(null); e.target.value = ""; } }} className="rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827]">
            <option value="" disabled>Apply Preset...</option>
            <option value="acme">Preset: acme</option>
            <option value="industrial">Preset: All 6 Wireframes</option>
            <option value="blank">Preset: Blank Canvas</option>
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-1 shadow-[2px_2px_0px_#111827]">
          <button type="button" onClick={() => setViewport("desktop")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition ${viewport === "desktop" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-white"}`}><Monitor className="size-3.5" />Desktop</button>
          <button type="button" onClick={() => setViewport("mobile")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition ${viewport === "mobile" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-white"}`}><Smartphone className="size-3.5" />Mobile</button>
        </div>

        <div className="flex items-center gap-2.5">
          <button type="button" onClick={handleUndo} disabled={undoStack.length === 0} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111827] bg-white px-3 py-1.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40"><Undo2 className="size-3.5" />Undo{undoStack.length > 0 ? ` (${undoStack.length})` : ""}</button>
          <button type="button" onClick={handleManualSave} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111827] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-emerald-50"><Check className="size-3.5 text-emerald-600" />{savedFlash ? "Saved!" : "Save"}</button>
          <button type="button" onClick={() => setShowBackendModal(true)} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111827] bg-[#F59E0B] px-3.5 py-1.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5"><Database className="size-3.5" />Site Admin Options</button>
          <button type="button" onClick={() => exportStandaloneZip(siteTitle, sections, cmsOptions)} className="inline-flex items-center gap-2 rounded-xl border-2 border-[#111827] bg-[#2563EB] px-4 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-700"><Download className="size-3.5" />Export ZIP</button>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <aside className="relative z-40 flex h-full shrink-0 border-r-2 border-[#111827] bg-white">
          <nav aria-label="Builder tools" className="flex w-[72px] shrink-0 flex-col items-center gap-2 bg-white py-3">
            {leftNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeLeftTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleLeftTab(item.id)}
                  className={`relative flex w-14 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2.5 text-[10px] font-bold transition ${isActive ? "bg-blue-50 text-[#2563EB] ring-2 ring-[#2563EB]" : "text-slate-600 hover:bg-slate-100 hover:text-[#111827]"}`}
                >
                  <div className={`flex size-8 items-center justify-center rounded-lg ${isActive ? "bg-[#2563EB] text-white" : "bg-slate-100 text-slate-700"}`}>
                    <Icon className="size-4" />
                  </div>
                  <span className="truncate">{item.label}</span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111827] px-1 text-[9px] font-extrabold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div
              data-lb-stage-hud="true"
              onPointerDownCapture={(e) => e.stopPropagation()}
              className="mt-auto flex w-14 flex-col items-center gap-1 rounded-2xl border-2 border-[#111827] bg-[#F4F5F7] p-1.5 text-[10px] font-bold text-[#111827] shadow-[2px_2px_0px_#111827]"
            >
              <button
                type="button"
                title="Pan mode (Ctrl+Left-Click hold, Space+Left-Click hold, or Middle-Click drag)"
                aria-label="Toggle Pan Mode"
                onClick={() => setPanToolActive((p) => !p)}
                className={`flex w-full flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition ${isPanReady ? "bg-[#2563EB] text-white" : "bg-white text-[#111827] hover:bg-blue-50"}`}
              >
                <Hand className={`size-3.5 ${isPanReady ? "text-white" : "text-[#111827]"}`} />
                <span>Pan</span>
              </button>

              <button
                type="button"
                title="Zoom in"
                aria-label="Zoom in"
                onClick={() => stepZoom(0.1)}
                className="flex h-6 w-full items-center justify-center rounded-lg bg-white text-slate-700 hover:bg-slate-100"
              >
                <Plus className="size-3.5" />
              </button>

              <span className="w-full py-0.5 text-center font-mono text-[10px] font-extrabold text-[#111827]">
                {Math.round(zoom * 100)}%
              </span>

              <button
                type="button"
                title="Zoom out"
                aria-label="Zoom out"
                onClick={() => stepZoom(-0.1)}
                className="flex h-6 w-full items-center justify-center rounded-lg bg-white text-slate-700 hover:bg-slate-100"
              >
                <Minus className="size-3.5" />
              </button>

              <button
                type="button"
                title="Center website preview & reset zoom to 100%"
                aria-label="Center website preview"
                onClick={handleCenterCanvas}
                className="flex w-full flex-col items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-white py-1.5 text-[10px] font-extrabold text-[#111827] transition hover:border-[#111827] hover:bg-blue-50 hover:text-[#2563EB]"
              >
                <LocateFixed className="size-3.5 text-[#2563EB]" />
                <span>Center</span>
              </button>
            </div>
          </nav>

          {activeLeftTab && (
            <div className="absolute top-0 bottom-0 left-[72px] z-40 flex w-72 flex-col border-r-2 border-[#111827] bg-white p-4 shadow-[6px_0px_18px_rgba(17,24,39,0.12)]">
              <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-extrabold tracking-wider text-[#111827] uppercase">
                  {leftNavItems.find((t) => t.id === activeLeftTab)?.label}
                </span>
                <button
                  type="button"
                  aria-label="Collapse sidebar panel"
                  onClick={() => setActiveLeftTab(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-[#111827]"
                >
                  <X className="size-4" />
                </button>
              </div>

              {activeLeftTab === "sections" && (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="mb-3 space-y-2 border-b border-slate-200 pb-3">
                    <span className="block text-[11px] font-semibold text-slate-500 lowercase">templates</span>
                    <button type="button" onClick={() => addSection("blank_canvas")} className="w-full rounded-xl border-2 border-[#111827] bg-white px-3 py-2.5 text-center text-xs font-extrabold tracking-wide text-[#111827] uppercase shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50">
                      ADD BLANK CANVAS
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">Block Library</p>
                    <button type="button" onClick={() => addSection(SECTION_REGISTRY.navbar_classic ? "navbar_classic" : Object.keys(SECTION_REGISTRY)[0])} className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-[#2563EB] px-2 py-1 text-[10px] font-extrabold text-white shadow-[1px_1px_0px_#111827] hover:bg-blue-700">
                      <Plus className="size-3" />Navigation Bar
                    </button>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-1">
                    {SECTION_CATEGORIES.map((cat) => (
                      <button key={cat} type="button" onClick={() => setActiveCategory(cat)} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${activeCategory === cat ? "border border-[#111827] bg-[#2563EB] text-white shadow-[1px_1px_0px_#111827]" : "text-[#111827] hover:bg-white"}`}>
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1">
                    {categoryBlocks.map(([type, def]) => {
                      const blocked = (def.category === "Navbar" || String(type || "").startsWith("navbar_")) && hasNavbar;
                      return (
                        <button key={type} type="button" disabled={blocked} onClick={() => addSection(type)} className={`flex w-full items-center justify-between rounded-xl border-2 border-[#111827] px-3 py-2 text-left text-xs font-bold transition ${blocked ? "cursor-not-allowed bg-slate-100 text-slate-400 opacity-70" : "bg-white text-[#111827] shadow-[2px_2px_0px_#111827] hover:-translate-y-0.5 hover:bg-blue-50"}`}>
                          <span className="truncate">{blocked ? `${def.label} (Already Added)` : def.label}</span>
                          {!blocked && <Plus className="size-3.5 shrink-0 text-[#2563EB]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeLeftTab === "elements" && (
                <div className="space-y-3 overflow-y-auto pr-1">
                  <p className="text-[11px] font-medium text-slate-500">
                    Click any element to drop it onto your Blank Canvas.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => addCanvasObject("text")} className="rounded-xl border-2 border-[#111827] bg-[#2563EB] px-2.5 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5">+ Add Text</button>
                    <button type="button" onClick={() => addCanvasObject("image")} className="rounded-xl border-2 border-[#111827] bg-white px-2.5 py-2.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50">+ Image</button>
                    <button type="button" onClick={() => addCanvasObject("rect")} className="rounded-xl border-2 border-[#111827] bg-white px-2.5 py-2.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50">+ Rectangle</button>
                    <button type="button" onClick={() => addCanvasObject("circle")} className="rounded-xl border-2 border-[#111827] bg-white px-2.5 py-2.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50">+ Circle</button>
                    <button type="button" onClick={() => addCanvasObject("triangle")} className="rounded-xl border-2 border-[#111827] bg-white px-2.5 py-2.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50">+ Triangle</button>
                    <button type="button" onClick={() => addCanvasObject("diamond")} className="rounded-xl border-2 border-[#111827] bg-white px-2.5 py-2.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50">+ Diamond</button>
                    <button type="button" onClick={() => addCanvasObject("pill")} className="rounded-xl border-2 border-[#111827] bg-white px-2.5 py-2.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50">+ Pill Shape</button>
                    <button type="button" onClick={() => addCanvasObject("line")} className="rounded-xl border-2 border-[#111827] bg-white px-2.5 py-2.5 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 hover:bg-blue-50">+ Accent Bar</button>
                  </div>
                </div>
              )}

              {activeLeftTab === "layers" && (
                <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
                  {sections.length === 0 && <p className="text-xs text-slate-500">No sections yet. Open Sections to add blocks.</p>}
                  {sections.map((sec, idx) => (
                    <div key={sec.id} ref={(el) => { layerRowRefs.current[idx] = el; }} onPointerDown={(e) => startLayerPointerDrag(e, idx)} onClick={() => { setSelectedId(sec.id); setSelectedCanvasElId(null); setSelectedCanvasElIds([]); setActiveTypoField(null); }} style={{ touchAction: "none" }} className={`flex cursor-grab select-none items-center justify-between gap-1.5 rounded-xl border-2 px-2 py-2 text-xs transition active:cursor-grabbing ${dragOverLayerIdx === idx && draggedLayerIdx !== null && draggedLayerIdx !== idx ? "border-[#2563EB] ring-2 ring-[#2563EB]" : ""} ${draggedLayerIdx === idx ? "opacity-75 shadow-[3px_3px_0px_#2563EB]" : "opacity-100"} ${selectedId === sec.id ? "border-[#111827] bg-[#F59E0B]/20 font-bold text-[#111827] shadow-[2px_2px_0px_#111827]" : "border-slate-200 bg-[#F4F5F7] text-slate-700 hover:border-[#111827] hover:bg-white"}`}>
                      <div className="flex min-w-0 items-center gap-1.5">
                        <GripVertical className="size-3.5 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <span className="block truncate font-bold">{SECTION_REGISTRY[sec.type]?.label || sec.type}</span>
                          <span className="text-[10px] font-semibold text-slate-500 uppercase">{SECTION_REGISTRY[sec.type]?.category}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
                        <button type="button" aria-label="Move up" onClick={() => moveSection(idx, -1)} className="rounded p-1 hover:bg-slate-200"><ArrowUp className="size-3" /></button>
                        <button type="button" aria-label="Move down" onClick={() => moveSection(idx, 1)} className="rounded p-1 hover:bg-slate-200"><ArrowDown className="size-3" /></button>
                        <button type="button" aria-label="Delete section" onClick={() => deleteSection(sec.id)} className="rounded p-1 text-[#EF4444] hover:bg-red-100"><Trash2 className="size-3" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeLeftTab === "objects" && (
                <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
                  {!activeBlankCanvas ? (
                    <div className="space-y-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600">
                      <p>Add or select a Blank Canvas section to manage its objects.</p>
                      <button type="button" onClick={() => addSection("blank_canvas")} className="w-full rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#111827]">+ Add Blank Canvas</button>
                    </div>
                  ) : (
                    <>
                      {(Array.isArray(activeBlankCanvas.props?.elements) ? activeBlankCanvas.props.elements : []).length === 0 && (
                        <p className="text-xs text-slate-500">No objects on this canvas yet. Open Elements to add text, shapes, or images.</p>
                      )}
                      {(Array.isArray(activeBlankCanvas.props?.elements) ? activeBlankCanvas.props.elements : []).map((el, eIdx) => {
                        const isObjSel = selectedCanvasElId === el.id || selectedCanvasElIds.includes(el.id);
                        const label = el.kind === "text" ? el.text || "Text" : el.kind === "image" ? (el.clippedShapeKind ? `Image (in ${el.clippedShapeKind})` : "Image") : `${(el.kind || "shape").toUpperCase()} Shape`;
                        return (
                          <div key={el.id} onClick={(e) => { setSelectedId(activeBlankCanvas.id); if (e.shiftKey) { const exists = selectedCanvasElIds.includes(el.id); const nextIds = exists ? selectedCanvasElIds.filter((id) => id !== el.id) : [...selectedCanvasElIds, el.id]; setSelectedCanvasElIds(nextIds); setSelectedCanvasElId(exists ? nextIds[nextIds.length - 1] || null : el.id); } else { setSelectedCanvasElIds([el.id]); setSelectedCanvasElId(el.id); } }} className={`flex cursor-pointer items-center justify-between gap-1 rounded-lg border-2 px-2 py-1.5 text-xs transition ${isObjSel ? "border-[#111827] bg-blue-50 font-bold text-[#111827] shadow-[2px_2px_0px_#111827]" : "border-slate-200 bg-[#F4F5F7] text-slate-700 hover:border-[#111827] hover:bg-white"}`}>
                            <span className="truncate">#{eIdx + 1} {label}</span>
                            <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                              <button type="button" aria-label="Move layer down" onClick={() => { if (eIdx === 0) return; const next = [...activeBlankCanvas.props.elements]; [next[eIdx - 1], next[eIdx]] = [next[eIdx], next[eIdx - 1]]; updateProps(activeBlankCanvas.id, { elements: next }); }} className="rounded p-0.5 hover:bg-slate-200"><ArrowUp className="size-3" /></button>
                              <button type="button" aria-label="Move layer up" onClick={() => { if (eIdx >= activeBlankCanvas.props.elements.length - 1) return; const next = [...activeBlankCanvas.props.elements]; [next[eIdx + 1], next[eIdx]] = [next[eIdx], next[eIdx + 1]]; updateProps(activeBlankCanvas.id, { elements: next }); }} className="rounded p-0.5 hover:bg-slate-200"><ArrowDown className="size-3" /></button>
                              <button type="button" aria-label="Delete object" onClick={() => { updateProps(activeBlankCanvas.id, { elements: activeBlankCanvas.props.elements.filter((item) => item.id !== el.id) }); if (selectedCanvasElId === el.id) setSelectedCanvasElId(null); }} className="rounded p-0.5 text-[#EF4444] hover:bg-red-100"><Trash2 className="size-3" /></button>
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>

                  <main
            ref={stageRef}
            onPointerDownCapture={handleStagePointerDown}
            onContextMenu={(e) => {
              if (e.ctrlKey || isPanningStage) e.preventDefault();
            }}
            style={{
              backgroundImage: "radial-gradient(#cbd5e1 1.25px, transparent 1.25px)",
              backgroundSize: "20px 20px",
              cursor: isPanningStage ? "grabbing" : isPanReady ? "grab" : undefined,
            }}
            className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-auto bg-[#ECEEF2]"
          >

            <div className="flex min-h-0 flex-1 items-start justify-center px-12 pt-6 pb-8">
              <div
                ref={previewCardRef}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transformOrigin: "top center",
                }}
                className={`overflow-hidden rounded-2xl border-2 border-[#111827] bg-white shadow-[6px_6px_0px_#111827] ${isPanningStage ? "" : "transition-transform duration-150 ease-out"} ${viewport === "mobile" ? "@container w-full max-w-[420px]" : "@container w-full max-w-[1120px]"}`}
                data-viewport={viewport}
              >
                <div className="flex h-9 items-center justify-between border-b-2 border-[#111827] bg-white px-4">
                  <div className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#2563EB]" /><span className="size-2.5 rounded-full bg-[#F59E0B]" /><span className="size-2.5 rounded-full bg-[#EF4444]" /></div>
                  <span className="rounded-md border border-slate-200 bg-[#F4F5F7] px-3 py-0.5 text-[11px] font-semibold text-slate-600">{siteTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "preview"}.html</span>
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">{viewport}</span>
                </div>

                {sections.map((sec, secIdx) => {
                  const Comp = SECTION_REGISTRY[sec.type]?.component;
                  if (!Comp) return null;
                  const isSelected = selectedId === sec.id;
                  const anchorId = getSectionAnchorId(sec, secIdx);
                  return (
                    <div key={sec.id} id={anchorId} data-section-anchor={anchorId} data-lb-section-id={sec.id} onClickCapture={(e) => {
                      if (suppressNextClickRef.current || e.ctrlKey) {
                        e.stopPropagation();
                        e.preventDefault();
                      }
                    }} onClick={(e) => {
                      if (suppressNextClickRef.current || e.ctrlKey) return;
                      const clickable = e.target.closest?.('a, button[type="button"], button:not([type="submit"])');
                      if (clickable && !clickable.closest("[data-lb-builder-ui]")) {
                        const labelText = (clickable.textContent || "").trim().toLowerCase();
                        const matchedBtnKey = Object.entries(sec.props || {}).find(([k, v]) => isButtonPropKey(k) && typeof v === "string" && v.trim() && labelText.includes(v.trim().toLowerCase()))?.[0];
                        if (matchedBtnKey) runConfiguredButtonAction(e, sec.props, matchedBtnKey, sections);
                        else {
                          const anchor = e.target.closest?.('a[href^="#"]');
                          if (anchor) {
                            const rawHref = (anchor.getAttribute("href") || "").trim();
                            const cleanId = rawHref.replace(/^#/, "");
                            if (cleanId === "top") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }
                            else if (cleanId) {
                              const targetEl = document.getElementById(cleanId) || document.querySelector(`[data-section-anchor="${cleanId}"]`) || document.querySelector(`[data-lb-section-id="${cleanId}"]`);
                              if (targetEl) { e.preventDefault(); targetEl.scrollIntoView({ behavior: "smooth", block: "start" }); }
                              else scrollToContact(e, rawHref);
                            }
                          }
                        }
                      }
                      setSelectedId(sec.id);
                    }} className={`relative transition-all ${isSelected ? "ring-3 ring-[#2563EB] ring-inset" : ""}`}>
                      <div className="absolute top-3 right-3 z-30 flex gap-1.5">
                        <button type="button" onClick={(e) => { e.stopPropagation(); setReplayMap((m) => ({ ...m, [sec.id]: (m[sec.id] || 0) + 1 })); }} className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1 text-xs font-bold text-[#111827] shadow-[2px_2px_0px_#111827] transition hover:bg-[#F59E0B]"><Play className="size-3 fill-current" />Replay</button>
                      </div>
                      <StyledSectionWrapper props={sec.props} anchorId={anchorId}>
                        <Comp {...sec.props} hideFloatingToolbar={true} replayKey={replayMap[sec.id] || 0} selectedElementId={selectedId === sec.id ? selectedCanvasElId : null} selectedElementIds={selectedId === sec.id ? selectedCanvasElIds : []} activeColorTarget={selectedId === sec.id ? colorPickerTarget : null} onOpenColorPicker={(targetKey) => { setSelectedId(sec.id); setColorPickerTarget((prev) => (prev === targetKey ? null : targetKey)); }} onSelectElement={(elId) => { setSelectedId(sec.id); setSelectedCanvasElId(elId); }} onSelectElements={(ids) => { setSelectedId(sec.id); setSelectedCanvasElIds(ids); }} onUpdateProps={(patch) => updateProps(sec.id, patch)} />
                      </StyledSectionWrapper>
                    </div>
                  );
                })}
              </div>
            </div>
          </main>

          {activeCanvasEl && (
            <div className="pointer-events-none absolute inset-x-0 bottom-5 z-40 flex justify-center px-3">
              <div
                data-lb-stage-hud="true"
                onPointerDownCapture={(e) => e.stopPropagation()}
                className="pointer-events-auto relative flex w-fit max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border-2 border-[#111827] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111827] shadow-[3px_3px_0px_#111827]"
              >
                {pillPopover === "curve" && isTextCanvasEl && (
                  <div className="absolute bottom-full left-1/2 mb-2.5 w-52 -translate-x-1/2 space-y-2 rounded-2xl border-2 border-[#111827] bg-white p-3 text-xs shadow-[3px_3px_0px_#111827]">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#111827]">Curve</span>
                      <span className="font-mono text-[11px] font-bold text-[#2563EB]">{(Number(activeCanvasEl.curveAmount ?? activeCanvasEl.textCurve)) || 0}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={(Number(activeCanvasEl.curveAmount ?? activeCanvasEl.textCurve)) || 0}
                      onChange={(e) => patchCanvasEl(activeCanvasEl.id, { curveAmount: Number(e.target.value), textCurve: Number(e.target.value) })}
                      className="w-full accent-[#2563EB]"
                    />
                  </div>
                )}

                {pillPopover === "spacing" && isTextCanvasEl && (
                  <div className="absolute bottom-full left-1/2 mb-2.5 w-60 -translate-x-1/2 space-y-2.5 rounded-2xl border-2 border-[#111827] bg-white p-3 text-xs shadow-[3px_3px_0px_#111827]">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[#111827]">Letter spacing</span>
                        <span className="font-mono text-[11px] font-bold text-[#2563EB]">{Number(activeCanvasEl.letterSpacing) || 0}px</span>
                      </div>
                      <input
                        type="range"
                        min="-4"
                        max="20"
                        step="0.5"
                        value={Number(activeCanvasEl.letterSpacing) || 0}
                        onChange={(e) => patchCanvasEl(activeCanvasEl.id, { letterSpacing: Number(e.target.value) })}
                        className="w-full accent-[#2563EB]"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[#111827]">Line spacing</span>
                        <span className="font-mono text-[11px] font-bold text-[#2563EB]">{Number(activeCanvasEl.lineHeight) || 1.2}</span>
                      </div>
                      <input
                        type="range"
                        min="0.8"
                        max="2.5"
                        step="0.1"
                        value={Number(activeCanvasEl.lineHeight) || 1.2}
                        onChange={(e) => patchCanvasEl(activeCanvasEl.id, { lineHeight: Number(e.target.value) })}
                        className="w-full accent-[#2563EB]"
                      />
                    </div>
                  </div>
                )}

                {pillPopover === "border" && !isTextCanvasEl && (
                  <div className="absolute bottom-full left-1/2 mb-2.5 w-64 -translate-x-1/2 space-y-3 rounded-2xl border-2 border-[#111827] bg-white p-3.5 text-xs shadow-[3px_3px_0px_#111827]">
                    <div className="grid grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        title="No border"
                        onClick={() => patchCanvasEl(activeCanvasEl.id, { borderStyle: "none", borderWidth: 0 })}
                        className={`flex h-9 items-center justify-center rounded-lg border text-xs font-extrabold transition ${activeBorderStyle === "none" ? "border-[#2563EB] bg-blue-50 text-[#2563EB]" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                      >
                        ?
                      </button>
                      <button
                        type="button"
                        title="Solid border"
                        onClick={() => patchCanvasEl(activeCanvasEl.id, { borderStyle: "solid", borderWidth: activeStrokeWeight > 0 ? activeStrokeWeight : 2 })}
                        className={`flex h-9 items-center justify-center rounded-lg border transition ${activeBorderStyle === "solid" ? "border-[#2563EB] bg-blue-50 text-[#2563EB]" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                      >
                        <span className="h-0.5 w-6 bg-current" />
                      </button>
                      <button
                        type="button"
                        title="Dashed border"
                        onClick={() => patchCanvasEl(activeCanvasEl.id, { borderStyle: "dashed", borderWidth: activeStrokeWeight > 0 ? activeStrokeWeight : 2 })}
                        className={`flex h-9 items-center justify-center rounded-lg border transition ${activeBorderStyle === "dashed" ? "border-[#2563EB] bg-blue-50 text-[#2563EB]" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                      >
                        <span className="h-0.5 w-6 border-t-2 border-dashed border-current" />
                      </button>
                      <button
                        type="button"
                        title="Dotted border"
                        onClick={() => patchCanvasEl(activeCanvasEl.id, { borderStyle: "dotted", borderWidth: activeStrokeWeight > 0 ? activeStrokeWeight : 2 })}
                        className={`flex h-9 items-center justify-center rounded-lg border transition ${activeBorderStyle === "dotted" ? "border-[#2563EB] bg-blue-50 text-[#2563EB]" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                      >
                        <span className="h-0.5 w-6 border-t-2 border-dotted border-current" />
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-700">Stroke weight</span>
                        <input
                          type="number"
                          min="0"
                          max="24"
                          value={activeStrokeWeight}
                          onChange={(e) => {
                            const w = Math.max(0, Math.min(24, Number(e.target.value) || 0));
                            patchCanvasEl(activeCanvasEl.id, {
                              borderWidth: w,
                              borderStyle: w === 0 ? "none" : activeBorderStyle === "none" ? "solid" : activeBorderStyle,
                            });
                          }}
                          className="w-14 rounded-lg border border-slate-300 bg-[#F4F5F7] px-2 py-1 text-center font-mono text-xs font-extrabold text-[#111827]"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="24"
                        value={activeStrokeWeight}
                        onChange={(e) => {
                          const w = Number(e.target.value);
                          patchCanvasEl(activeCanvasEl.id, {
                            borderWidth: w,
                            borderStyle: w === 0 ? "none" : activeBorderStyle === "none" ? "solid" : activeBorderStyle,
                          });
                        }}
                        className="w-full accent-[#111827]"
                      />
                    </div>
                  </div>
                )}

                {pillPopover === "corner" && !isTextCanvasEl && (
                  <div className="absolute bottom-full left-1/2 mb-2.5 w-64 -translate-x-1/2 space-y-3 rounded-2xl border-2 border-[#111827] bg-white p-3.5 text-xs shadow-[3px_3px_0px_#111827]">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-700">Corner rounding</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={activeCornerRadius}
                          onChange={(e) => patchCanvasEl(activeCanvasEl.id, { radius: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                          className="w-14 rounded-lg border border-slate-300 bg-[#F4F5F7] px-2 py-1 text-center font-mono text-xs font-extrabold text-[#111827]"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={activeCornerRadius}
                        onChange={(e) => patchCanvasEl(activeCanvasEl.id, { radius: Number(e.target.value) })}
                        className="w-full accent-[#111827]"
                      />
                    </div>
                    <div className="space-y-1.5 border-t border-slate-200 pt-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-700">Sides</span>
                        <input
                          type="number"
                          min="3"
                          max="12"
                          value={activeSides}
                          onChange={(e) => patchCanvasEl(activeCanvasEl.id, { sides: Math.max(3, Math.min(12, Number(e.target.value) || 4)) })}
                          className="w-14 rounded-lg border border-slate-300 bg-[#F4F5F7] px-2 py-1 text-center font-mono text-xs font-extrabold text-[#111827]"
                        />
                      </div>
                      <input
                        type="range"
                        min="3"
                        max="12"
                        value={activeSides}
                        onChange={(e) => patchCanvasEl(activeCanvasEl.id, { sides: Number(e.target.value) })}
                        className="w-full accent-[#111827]"
                      />
                    </div>
                  </div>
                )}

                {pillPopover === "transparency" && (
                  <div className="absolute right-0 bottom-full mb-2.5 w-56 space-y-2 rounded-2xl border-2 border-[#111827] bg-white p-3 text-xs shadow-[3px_3px_0px_#111827]">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#111827]">Transparency</span>
                      <span className="font-mono text-[11px] font-bold text-[#2563EB]">
                        {Math.round((1 - (activeCanvasEl.opacity ?? 1)) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={Math.round((1 - (activeCanvasEl.opacity ?? 1)) * 100)}
                      onChange={(e) => {
                        const pct = Number(e.target.value);
                        patchCanvasEl(activeCanvasEl.id, { opacity: Math.max(0, Math.min(1, 1 - pct / 100)) });
                      }}
                      className="w-full accent-[#2563EB]"
                    />
                  </div>
                )}

                {isTextCanvasEl ? (
                  <>
                    <select
                      aria-label="Object Font"
                      value={activeCanvasEl.fontFamily || ""}
                      onChange={(e) => patchCanvasEl(activeCanvasEl.id, { fontFamily: e.target.value })}
                      className="rounded-full border border-slate-300 bg-[#F4F5F7] px-2.5 py-1 text-xs font-semibold text-[#111827] focus:border-[#2563EB] focus:outline-none"
                    >
                      {GOOGLE_FONTS.map((f) => (
                        <option key={f.label} value={f.value}>{f.label}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      aria-label="Decrease font size"
                      onClick={() => patchCanvasEl(activeCanvasEl.id, { fontSize: Math.max(10, (Number(activeCanvasEl.fontSize) || 28) - 2) })}
                      className="flex size-7 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="min-w-7 text-center font-mono text-xs font-extrabold text-[#111827]">
                      {Number(activeCanvasEl.fontSize) || 28}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase font size"
                      onClick={() => patchCanvasEl(activeCanvasEl.id, { fontSize: Math.min(160, (Number(activeCanvasEl.fontSize) || 28) + 2) })}
                      className="flex size-7 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
                    >
                      <Plus className="size-3.5" />
                    </button>
                    <span className="h-4 w-px bg-slate-200" />
                    <button
                      type="button"
                      title="Text color"
                      onClick={() => setColorPickerTarget((prev) => (prev === "textColor" ? null : "textColor"))}
                      className={`flex size-7 items-center justify-center rounded-full border transition ${colorPickerTarget === "textColor" ? "border-[#2563EB] ring-2 ring-[#2563EB]/40" : "border-slate-300 hover:border-[#111827]"}`}
                    >
                      <span
                        className="size-4 rounded-full border border-slate-300"
                        style={{ backgroundColor: activeCanvasEl.textColor || "#111827" }}
                      />
                    </button>
                    <button
                      type="button"
                      title="Bold"
                      onClick={() => patchCanvasEl(activeCanvasEl.id, { fontWeight: activeCanvasEl.fontWeight === "700" || activeCanvasEl.fontWeight === "bold" ? "400" : "700" })}
                      className={`flex size-7 items-center justify-center rounded-full text-xs font-extrabold transition ${activeCanvasEl.fontWeight === "700" || activeCanvasEl.fontWeight === "bold" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      B
                    </button>
                    <button
                      type="button"
                      title="Italic"
                      onClick={() => patchCanvasEl(activeCanvasEl.id, { fontStyle: activeCanvasEl.fontStyle === "italic" ? "normal" : "italic" })}
                      className={`flex size-7 items-center justify-center rounded-full font-serif text-xs italic transition ${activeCanvasEl.fontStyle === "italic" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      I
                    </button>
                    <button
                      type="button"
                      title="Underline"
                      onClick={() => { const cur = String(activeCanvasEl.textDecoration || ""); const has = cur.includes("underline"); const next = has ? cur.replace(/\bunderline\b/g, "").trim().replace(/\s+/g, " ") : `${cur} underline`.trim(); patchCanvasEl(activeCanvasEl.id, { textDecoration: next || "none" }); }}
                      className={`flex size-7 items-center justify-center rounded-full transition ${Boolean(activeCanvasEl.textDecoration?.includes("underline")) ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      <Underline className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Strikethrough"
                      onClick={() => { const cur = String(activeCanvasEl.textDecoration || ""); const has = cur.includes("line-through"); const next = has ? cur.replace(/\bline-through\b/g, "").trim().replace(/\s+/g, " ") : `${cur} line-through`.trim(); patchCanvasEl(activeCanvasEl.id, { textDecoration: next || "none" }); }}
                      className={`flex size-7 items-center justify-center rounded-full transition ${Boolean(activeCanvasEl.textDecoration?.includes("line-through")) ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      <Strikethrough className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Text case"
                      onClick={() => cycleTextCase(activeCanvasEl)}
                      className={`flex size-7 items-center justify-center rounded-full text-[11px] font-extrabold transition ${activeCanvasEl.textCase && activeCanvasEl.textCase !== "none" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      aA
                    </button>
                    <span className="h-4 w-px bg-slate-200" />
                    <div className="flex items-center gap-0.5 rounded-full bg-[#F4F5F7] p-0.5">
                      <button
                        type="button"
                        title="Align left"
                        onClick={() => patchCanvasEl(activeCanvasEl.id, { textAlign: "left" })}
                        className={`flex size-6 items-center justify-center rounded-full transition ${(activeCanvasEl.textAlign || "left") === "left" ? "bg-[#2563EB] text-white" : "text-slate-700 hover:bg-white"}`}
                      >
                        <AlignLeft className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Align center"
                        onClick={() => patchCanvasEl(activeCanvasEl.id, { textAlign: "center" })}
                        className={`flex size-6 items-center justify-center rounded-full transition ${activeCanvasEl.textAlign === "center" ? "bg-[#2563EB] text-white" : "text-slate-700 hover:bg-white"}`}
                      >
                        <AlignCenter className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Align right"
                        onClick={() => patchCanvasEl(activeCanvasEl.id, { textAlign: "right" })}
                        className={`flex size-6 items-center justify-center rounded-full transition ${activeCanvasEl.textAlign === "right" ? "bg-[#2563EB] text-white" : "text-slate-700 hover:bg-white"}`}
                      >
                        <AlignRight className="size-3.5" />
                      </button>
                    </div>
                    <span className="h-4 w-px bg-slate-200" />
                    <button
                      type="button"
                      title="Curve"
                      onClick={() => setPillPopover((p) => (p === "curve" ? null : "curve"))}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${pillPopover === "curve" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      <span>Curve</span>
                    </button>
                    <button
                      type="button"
                      title="Spacing"
                      onClick={() => setPillPopover((p) => (p === "spacing" ? null : "spacing"))}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${pillPopover === "spacing" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      <MoveHorizontal className="size-3.5" />
                      <span>Spacing</span>
                    </button>
                  </>
                ) : (
                  <>
                    <span className="px-1.5 text-xs font-bold text-[#111827]">Edit</span>
                    <button
                      type="button"
                      title="Object color"
                      onClick={() => setColorPickerTarget((prev) => (prev === "fillColor" ? null : "fillColor"))}
                      className={`flex size-7 items-center justify-center rounded-full border transition ${colorPickerTarget === "fillColor" ? "border-[#2563EB] ring-2 ring-[#2563EB]/40" : "border-slate-300 hover:border-[#111827]"}`}
                    >
                      <span
                        className="size-4 rounded-full border border-slate-300"
                        style={{
                          backgroundColor:
                            activeCanvasEl.fillColor && activeCanvasEl.fillColor !== "transparent"
                              ? activeCanvasEl.fillColor
                              : "#2563EB",
                        }}
                      />
                    </button>
                    <button
                      type="button"
                      title="Border & stroke weight"
                      aria-label="Border & stroke weight"
                      onClick={() => setPillPopover((p) => (p === "border" ? null : "border"))}
                      className={`flex size-7 items-center justify-center rounded-full transition ${pillPopover === "border" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      <Square className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Corner rounding & sides"
                      aria-label="Corner rounding & sides"
                      onClick={() => setPillPopover((p) => (p === "corner" ? null : "corner"))}
                      className={`flex size-7 items-center justify-center rounded-full transition ${pillPopover === "corner" ? "bg-[#2563EB] text-white" : "text-[#111827] hover:bg-slate-100"}`}
                    >
                      <CornerUpLeft className="size-3.5" />
                    </button>
                  </>
                )}

                <span className="h-4 w-px bg-slate-200" />
                <button
                  type="button"
                  title="Transparency"
                  aria-label="Transparency"
                  onClick={() => setPillPopover((p) => (p === "transparency" ? null : "transparency"))}
                  style={{
                    backgroundImage: "linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)",
                    backgroundSize: "8px 8px",
                    backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
                  }}
                  className={`size-6 rounded-full border transition ${pillPopover === "transparency" ? "border-[#2563EB] ring-2 ring-[#2563EB]" : "border-slate-300 hover:border-[#111827]"}`}
                />
                <span className="h-4 w-px bg-slate-200" />
                <button
                  type="button"
                  title="Delete selected object"
                  onClick={() => removeCanvasEl(activeCanvasEl.id)}
                  className="flex size-7 items-center justify-center rounded-full text-[#EF4444] transition hover:bg-red-50"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          )}

        <aside className="relative z-30 w-80 shrink-0 overflow-y-auto border-l-2 border-[#111827] bg-white p-4">
          {renderRightColorDrawer()}
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#111827] pb-2.5">
                <h2 className="font-display text-sm font-extrabold text-[#111827]">{SECTION_REGISTRY[selected.type]?.label}</h2>
                <span className="rounded-md border border-[#111827] bg-[#F59E0B] px-2 py-0.5 text-[10px] font-extrabold text-[#111827]">EDITING</span>
              </div>

              <div className="space-y-1 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-extrabold tracking-wider text-[#111827] uppercase">Section ID (#anchor)</label>
                  <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#2563EB]">#{getSectionAnchorId(selected, sections.findIndex((s) => s.id === selected.id))}</span>
                </div>
                <input type="text" value={typeof selected.props.sectionId === "string" ? selected.props.sectionId : getSectionAnchorId(selected, sections.findIndex((s) => s.id === selected.id))} onChange={(e) => updateProps(selected.id, { sectionId: slugifySectionId(e.target.value, "") })} className="w-full rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1 font-mono text-xs font-semibold text-[#111827]" />
              </div>

              <SectionImageControls section={selected} onUpdateProps={updateProps} />

              {Object.entries(selected.props).map(([key, val]) => {
                if (typeof val !== "string" || HIDDEN_STRING_KEYS.has(key) || key === "logoImage") return null;
                const isImg = key.toLowerCase().includes("image"), fieldStyle = (selected.props.textStyles || {})[key] || {}, isOpen = activeTypoField === key;
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700 capitalize">{key}</label>
                      {!isImg && <button type="button" onClick={() => setActiveTypoField(isOpen ? null : key)} className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${isOpen ? "border-[#111827] bg-[#2563EB] text-white" : "border-slate-300 bg-[#F4F5F7] text-[#111827]"}`}><Type className="size-3" />Aa</button>}
                    </div>
                    {isImg ? (
                      <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F4F5F7] p-2">
                        {val && <img src={val} alt={key} className="h-20 w-full rounded-lg border border-[#111827] bg-white object-cover" />}
                        <input type="text" value={val} onChange={(e) => updateProps(selected.id, { [key]: e.target.value })} className="w-full rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1.5 text-xs text-[#111827]" />
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1 text-xs font-bold text-[#111827]"><Upload className="size-3.5 text-[#2563EB]" />Upload Image<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) readFileAsDataUrl(f, (dataUrl) => updateProps(selected.id, { [key]: dataUrl })); }} /></label>
                      </div>
                    ) : (
                      <>
                        <textarea rows={val.length > 50 ? 3 : 1} value={val} onChange={(e) => updateProps(selected.id, { [key]: e.target.value })} className="w-full rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-2.5 py-1.5 text-xs text-[#111827]" />
                        {isOpen && (
                          <div className="space-y-2 rounded-xl border-2 border-[#111827] bg-[#1E1E1E] p-3 text-white">
                            <select value={fieldStyle.fontFamily || ""} onChange={(e) => updateFieldStyle(selected.id, key, { fontFamily: e.target.value })} className="w-full rounded-lg border border-neutral-600 bg-neutral-800 px-2.5 py-1.5 text-xs text-white">{GOOGLE_FONTS.map((f) => <option key={f.label} value={f.value}>{f.label}</option>)}</select>
                            <div className="grid grid-cols-2 gap-2">
                              <select value={fieldStyle.fontWeight || ""} onChange={(e) => updateFieldStyle(selected.id, key, { fontWeight: e.target.value })} className="rounded-lg border border-neutral-600 bg-neutral-800 px-2 py-1.5 text-xs text-white"><option value="">Weight: Auto</option>{FONT_WEIGHTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}</select>
                              <input type="number" min="10" max="120" value={fieldStyle.fontSize || ""} onChange={(e) => updateFieldStyle(selected.id, key, { fontSize: e.target.value })} className="rounded-lg border border-neutral-600 bg-neutral-800 px-2 py-1.5 text-xs text-white" />
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}

              {listKey && (
                <div className="space-y-3 border-t-2 border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold text-[#111827] uppercase">{listKey}</p>
                    <button type="button" onClick={addListItem} className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white"><Plus className="size-3" />Add Item</button>
                  </div>
                  {selected.props[listKey].map((item, idx) => (
                    <div key={item.id || idx} className="space-y-1.5 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-2.5">
                      <div className="flex items-center justify-between"><span className="text-[10px] font-extrabold text-slate-600">#{idx + 1}</span><button type="button" onClick={() => removeListItem(idx)} className="text-[11px] font-bold text-[#EF4444]">Remove</button></div>
                      <input type="text" value={item.title} onChange={(e) => { const next = [...selected.props[listKey]]; next[idx] = { ...item, title: e.target.value }; updateProps(selected.id, { [listKey]: next }); }} className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-xs font-semibold text-[#111827]" />
                    </div>
                  ))}
                </div>
              )}

              {selected.type === "blank_canvas" && activeCanvasEl && (
                <div className="space-y-2 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-3">
                  <div className="flex items-center justify-between"><span className="text-[11px] font-extrabold text-[#2563EB] uppercase">Selected {activeCanvasEl.kind || "text"}</span><button type="button" onClick={() => removeCanvasEl(activeCanvasEl.id)} className="text-[11px] font-bold text-[#EF4444]">Delete</button></div>
                  {(activeCanvasEl.kind || "text") === "text" && <p className="rounded border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-600">Double-click the text directly on the canvas to edit.</p>}
                  {(activeCanvasEl.kind || "text") === "image" && <input type="text" placeholder="Paste image URL" value={activeCanvasEl.image || ""} onChange={(e) => patchCanvasEl(activeCanvasEl.id, { image: e.target.value })} className="w-full rounded border border-[#111827] bg-white px-2 py-1 text-xs text-[#111827]" />}
                </div>
              )}

              <div className="space-y-2 border-t-2 border-slate-200 pt-3">
                <p className="text-xs font-extrabold text-[#111827] uppercase">Section Background</p>
                <div className="flex items-center gap-2">
                  <input type="color" value={selected.props.bgColor || "#ffffff"} onChange={(e) => updateProps(selected.id, { bgColor: e.target.value })} className="h-8 w-10 cursor-pointer rounded-lg border-2 border-[#111827] bg-transparent" />
                  <input type="text" value={selected.props.bgColor || ""} onChange={(e) => updateProps(selected.id, { bgColor: e.target.value })} className="flex-1 rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-2.5 py-1 text-xs font-semibold text-[#111827]" />
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs font-medium text-slate-500">Select a section to edit.</p>
          )}
        </aside>
      </div>

      {showBackendModal && (
        <div onClick={() => setShowBackendModal(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md space-y-3 rounded-2xl border-2 border-[#111827] bg-white p-5 text-[#111827]">
            <h3 className="text-base font-extrabold">Site Admin Options</h3>
            <input type="text" value={cmsOptions.passcode} onChange={(e) => setCmsOptions({ ...cmsOptions, passcode: e.target.value })} className="w-full rounded-lg border-2 border-[#111827] bg-[#F4F5F7] px-3 py-1.5 text-xs" />
            <div className="flex justify-end"><button type="button" onClick={() => setShowBackendModal(false)} className="rounded-xl border-2 border-[#111827] bg-[#2563EB] px-4 py-1.5 text-xs font-bold text-white">Done</button></div>
          </div>
        </div>
      )}
      <ConfirmModal open={Boolean(confirmState)} title={confirmState?.title} message={confirmState?.message} confirmLabel={confirmState?.confirmLabel} variant={confirmState?.variant} onConfirm={confirmState?.onConfirm} onCancel={() => setConfirmState(null)} />
    </div>
  );
}
