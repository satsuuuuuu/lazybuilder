import { useEffect, useRef, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Minus, Plus, Strikethrough, Underline } from "lucide-react";

const RESIZE_HANDLES = [
  { dir: "nw", cursor: "nwse-resize", className: "-top-1.5 -left-1.5 h-3 w-3 rounded-full" },
  { dir: "n", cursor: "ns-resize", className: "-top-1 left-1/2 -translate-x-1/2 h-2 w-5 rounded-full" },
  { dir: "ne", cursor: "nesw-resize", className: "-top-1.5 -right-1.5 h-3 w-3 rounded-full" },
  { dir: "e", cursor: "ew-resize", className: "top-1/2 -right-1 -translate-y-1/2 h-5 w-2 rounded-full" },
  { dir: "se", cursor: "nwse-resize", className: "-bottom-1.5 -right-1.5 h-3 w-3 rounded-full" },
  { dir: "s", cursor: "ns-resize", className: "-bottom-1 left-1/2 -translate-x-1/2 h-2 w-5 rounded-full" },
  { dir: "sw", cursor: "nesw-resize", className: "-bottom-1.5 -left-1.5 h-3 w-3 rounded-full" },
  { dir: "w", cursor: "ew-resize", className: "top-1/2 -left-1 -translate-y-1/2 h-5 w-2 rounded-full" },
];

const SNAP_PX_THRESHOLD = 10;
const FONT_OPTIONS = ["Canva Sans", "Inter, sans-serif", "Plus Jakarta Sans, sans-serif", "Poppins, sans-serif", "Georgia, serif", "JetBrains Mono, monospace"];

function clampPct(val, max = 96) {
  return Math.max(0, Math.min(max, Math.round(val * 100) / 100));
}

function getCombinedBounds(ids, containerEl) {
  if (!containerEl || !Array.isArray(ids) || ids.length === 0) return null;
  let minLeft = Infinity, maxRight = -Infinity, minTop = Infinity, maxBottom = -Infinity;
  ids.forEach((id) => {
    const node = containerEl.querySelector(`[data-canvas-el="${id}"]`);
    if (!node) return;
    const r = node.getBoundingClientRect();
    if (r.width <= 0 && r.height <= 0) return;
    if (r.left < minLeft) minLeft = r.left;
    if (r.right > maxRight) maxRight = r.right;
    if (r.top < minTop) minTop = r.top;
    if (r.bottom > maxBottom) maxBottom = r.bottom;
  });
  if (!Number.isFinite(minLeft) || !Number.isFinite(maxRight) || !Number.isFinite(minTop) || !Number.isFinite(maxBottom)) return null;
  return { left: minLeft, right: maxRight, top: minTop, bottom: maxBottom, centerX: (minLeft + maxRight) / 2, centerY: (minTop + maxBottom) / 2 };
}

function getDashArray(style, strokeW) {
  if (!strokeW || strokeW <= 0) return undefined;
  if (style === "dashed") return `${Math.max(6, strokeW * 3)} ${Math.max(4, strokeW * 2)}`;
  if (style === "dotted") return `${Math.max(2, strokeW)} ${Math.max(4, strokeW * 2.5)}`;
  return undefined;
}

function buildShapeClipData(kind, widthPx, heightPx, radius = 14, dashArray = undefined) {
  const w = Math.max(24, widthPx);
  const h = Math.max(14, heightPx);
  if (kind === "circle") {
    return {
      clipPath: undefined,
      svgRender: (fill, stroke, strokeW, dash) => {
        const pad = Math.min(Math.min(w, h) * 0.35, Math.max(1, (Number(strokeW) || 0) / 2 + 1));
        return (
          <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
            <ellipse cx={w / 2} cy={h / 2} rx={Math.max(2, w / 2 - pad)} ry={Math.max(2, h / 2 - pad)} fill={fill} stroke={stroke} strokeWidth={strokeW} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />
          </svg>
        );
      },
    };
  }
  if (kind === "triangle") {
    return {
      clipPath: undefined,
      svgRender: (fill, stroke, strokeW, dash) => {
        const pad = Math.min(Math.min(w, h) * 0.35, Math.max(2, (Number(strokeW) || 0) / 2 + 1));
        return (
          <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
            <polygon points={`${w / 2},${pad} ${w - pad},${h - pad} ${pad},${h - pad}`} fill={fill} stroke={stroke} strokeWidth={strokeW} strokeDasharray={dash} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        );
      },
    };
  }
  if (kind === "diamond") {
    return {
      clipPath: undefined,
      svgRender: (fill, stroke, strokeW, dash) => {
        const pad = Math.min(Math.min(w, h) * 0.35, Math.max(2, (Number(strokeW) || 0) / 2 + 1));
        return (
          <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
            <polygon points={`${w / 2},${pad} ${w - pad},${h / 2} ${w / 2},${h - pad} ${pad},${h / 2}`} fill={fill} stroke={stroke} strokeWidth={strokeW} strokeDasharray={dash} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        );
      },
    };
  }
  const maxR = Math.min(w, h) / 2;
  const r = kind === "pill" || kind === "line" ? maxR : Math.max(0, Math.min(maxR, Number(radius ?? 14)));
  const cssBorderStyle = dashArray ? "dashed" : "solid";
  return {
    clipPath: undefined,
    borderRadiusPx: r,
    svgRender: (fill, stroke, strokeW) => (
      <div style={{ width: "100%", height: "100%", backgroundColor: fill, borderRadius: `${r}px`, border: strokeW > 0 ? `${strokeW}px ${cssBorderStyle} ${stroke}` : "none", boxSizing: "border-box" }} />
    ),
  };
}

function ShapePreviewSvg({ kind, widthPx, heightPx, fillColor, borderColor, borderWidthPx = 2, borderStyle = "solid", radius = 14 }) {
  const hasBorder = borderStyle !== "none" && borderColor && borderColor !== "transparent" && Number(borderWidthPx) > 0;
  const strokeW = hasBorder ? Math.max(1, Number(borderWidthPx)) : 0;
  const fill = fillColor && fillColor !== "transparent" ? fillColor : "#2563EB";
  const stroke = hasBorder ? borderColor : "none";
  const dashArray = getDashArray(borderStyle, strokeW);
  const spec = buildShapeClipData(kind, widthPx, heightPx, radius, dashArray);
  return spec.svgRender(fill, stroke, strokeW, dashArray);
}

function CurvedTextSvg({ id, text, widthPx, fontSizePx, curveAmount, textColor, fontFamily, fontWeight, fontStyle, textDecoration, textTransform, textAlign, letterSpacing }) {
  const safeW = Math.max(140, widthPx);
  const curvePx = Number(curveAmount) || 0;
  const padY = Math.max(24, Math.abs(curvePx) + fontSizePx);
  const svgH = Math.max(fontSizePx * 2.2, padY * 2);
  const midY = svgH / 2;
  const startX = 12;
  const endX = safeW - 12;
  const ctrlX = safeW / 2;
  const ctrlY = midY - curvePx;
  const pathD = `M ${startX} ${midY} Q ${ctrlX} ${ctrlY} ${endX} ${midY}`;
  const startOffset = textAlign === "center" ? "50%" : textAlign === "right" ? "100%" : "0%";
  const textAnchor = textAlign === "center" ? "middle" : textAlign === "right" ? "end" : "start";
  const displayText = textTransform === "uppercase" ? (text || "Editable Text").toUpperCase() : text || "Editable Text";
  const pathId = `curve-path-${id}`;

  return (
    <svg viewBox={`0 0 ${safeW} ${svgH}`} className="pointer-events-none h-full w-full overflow-visible">
      <defs>
        <path id={pathId} d={pathD} fill="none" />
      </defs>
      <text
        fill={textColor || "#111827"}
        fontSize={fontSizePx}
        fontFamily={fontFamily || "Canva Sans, sans-serif"}
        fontWeight={fontWeight ?? 700}
        fontStyle={fontStyle || "normal"}
        textDecoration={textDecoration || "none"}
        letterSpacing={letterSpacing !== undefined ? `${letterSpacing}px` : undefined}
      >
        <textPath href={`#${pathId}`} startOffset={startOffset} textAnchor={textAnchor}>
          {displayText}
        </textPath>
      </text>
    </svg>
  );
}

export function BlankCanvasSection({ bgColor = "#ffffff", bgImage = "", elements = [], selectedElementId = null, selectedElementIds = [], activeColorTarget = null, onOpenColorPicker, onSelectElement, onSelectElements, onUpdateProps, hideFloatingToolbar = false }) {
  const items = Array.isArray(elements) ? elements : [];
  const activeIds = Array.isArray(selectedElementIds) && selectedElementIds.length > 0
    ? selectedElementIds
    : selectedElementId
    ? [selectedElementId]
    : [];
  const primarySelected = items.find((it) => it.id === selectedElementId) || items.find((it) => activeIds.includes(it.id)) || null;

  const canvasRef = useRef(null);
  const editableRefs = useRef({});
  const cancelEditRef = useRef(false);
  const historyRef = useRef({ past: [], future: [], lastSerialized: "" });

  const [editingId, setEditingId] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dropTargetShapeId, setDropTargetShapeId] = useState(null);
  const [resizingState, setResizingState] = useState(null);
  const [guides, setGuides] = useState({ xPct: null, yPct: null });
  const [openPopover, setOpenPopover] = useState(null);

  useEffect(() => {
    setOpenPopover(null);
  }, [selectedElementId, selectedElementIds]);

  useEffect(() => {
    if (!editingId) return;
    const node = editableRefs.current[editingId];
    if (!node) return;
    node.focus();
    const sel = window.getSelection();
    if (sel && node.childNodes.length > 0) {
      const range = document.createRange();
      range.selectNodeContents(node);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }, [editingId]);

  useEffect(() => {
    const serialized = JSON.stringify(items);
    if (!historyRef.current.lastSerialized) { historyRef.current.lastSerialized = serialized; return; }
    if (serialized !== historyRef.current.lastSerialized) {
      historyRef.current.past = [...historyRef.current.past.slice(-29), historyRef.current.lastSerialized];
      historyRef.current.future = [];
      historyRef.current.lastSerialized = serialized;
    }
  }, [items]);

  const applyElementsChange = (nextElements) => {
    if (typeof onUpdateProps !== "function") return;
    historyRef.current.lastSerialized = JSON.stringify(nextElements);
    onUpdateProps({ elements: nextElements });
  };

  const commitSelection = (nextIds, primaryId = null) => {
    const unique = Array.from(new Set((nextIds || []).filter(Boolean)));
    if (typeof onSelectElements === "function") onSelectElements(unique);
    if (typeof onSelectElement === "function") onSelectElement(primaryId !== null ? primaryId : unique[unique.length - 1] || null);
  };

  const applySelectionClick = (e, itemId) => {
    if (e.shiftKey) {
      const exists = activeIds.includes(itemId);
      const nextIds = exists ? activeIds.filter((id) => id !== itemId) : [...activeIds, itemId];
      commitSelection(nextIds, exists ? nextIds[nextIds.length - 1] || null : itemId);
    } else {
      commitSelection([itemId], itemId);
    }
  };

  const updateElement = (id, patch) => {
    if (typeof onUpdateProps !== "function") return;
    applyElementsChange(items.map((el) => (el.id === id ? { ...el, ...patch } : el)));
  };

  const updateSelectedTargets = (patchOrFn) => {
    const targetIds = activeIds.length > 0 ? activeIds : primarySelected ? [primarySelected.id] : [];
    if (targetIds.length === 0) return;
    applyElementsChange(items.map((el) => {
      if (!targetIds.includes(el.id)) return el;
      const patch = typeof patchOrFn === "function" ? patchOrFn(el) : patchOrFn;
      return { ...el, ...patch };
    }));
  };

  const handleUndo = () => {
    if (typeof onUpdateProps !== "function") return;
    const { past, future, lastSerialized } = historyRef.current;
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    historyRef.current.past = past.slice(0, -1);
    historyRef.current.future = [lastSerialized, ...future.slice(0, 29)];
    historyRef.current.lastSerialized = previous;
    try { onUpdateProps({ elements: JSON.parse(previous) }); } catch {}
  };

  const handleRedo = () => {
    if (typeof onUpdateProps !== "function") return;
    const { past, future, lastSerialized } = historyRef.current;
    if (future.length === 0) return;
    const nextSnapshot = future[0];
    historyRef.current.past = [...past.slice(-29), lastSerialized];
    historyRef.current.future = future.slice(1);
    historyRef.current.lastSerialized = nextSnapshot;
    try { onUpdateProps({ elements: JSON.parse(nextSnapshot) }); } catch {}
  };

  const handleDuplicateSelected = () => {
    if (typeof onUpdateProps !== "function" || activeIds.length === 0) return;
    const clones = [], newIds = [];
    activeIds.forEach((id, idx) => {
      const source = items.find((el) => el.id === id);
      if (!source) return;
      const newId = `${source.id || "el"}-copy-${Date.now()}-${idx}`;
      newIds.push(newId);
      clones.push({ ...source, id: newId, x: clampPct((Number.isFinite(source.x) ? source.x : 15) + 3), y: clampPct((Number.isFinite(source.y) ? source.y : 15) + 3) });
    });
    if (clones.length > 0) { applyElementsChange([...items, ...clones]); commitSelection(newIds, newIds[newIds.length - 1]); }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (editingId) return;
      const target = e.target;
      const isFormField = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (isFormField) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? handleRedo() : handleUndo(); return; }
      if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); handleRedo(); return; }
      if (mod && e.key.toLowerCase() === "d" && activeIds.length > 0) { e.preventDefault(); handleDuplicateSelected(); return; }
      if (activeIds.length > 0 && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        const stepPct = e.shiftKey ? 2.5 : 0.5;
        let dx = 0, dy = 0;
        if (e.key === "ArrowLeft") dx = -stepPct;
        if (e.key === "ArrowRight") dx = stepPct;
        if (e.key === "ArrowUp") dy = -stepPct;
        if (e.key === "ArrowDown") dy = stepPct;
        applyElementsChange(items.map((el) => activeIds.includes(el.id) ? { ...el, x: clampPct((Number.isFinite(el.x) ? el.x : 15) + dx), y: clampPct((Number.isFinite(el.y) ? el.y : 15) + dy) } : el));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const findOverlappingShape = (draggedId, clientX, clientY) => {
    const shapeEls = items.filter((el) => el.id !== draggedId && el.kind && el.kind !== "text" && el.kind !== "image");
    for (let i = shapeEls.length - 1; i >= 0; i--) {
      const node = canvasRef.current?.querySelector(`[data-canvas-el="${shapeEls[i].id}"]`);
      if (!node) continue;
      const r = node.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) return shapeEls[i];
    }
    return null;
  };

  const handlePointerDown = (e, item) => {
    if (editingId === item.id || e.button !== 0) return;
    if (e.target.closest?.("[data-resize-handle]")) return;
    e.stopPropagation();
    const isAlreadyInGroup = !e.shiftKey && activeIds.includes(item.id) && activeIds.length > 1;
    const dragIds = isAlreadyInGroup ? activeIds : e.shiftKey ? (activeIds.includes(item.id) ? activeIds : [...activeIds, item.id]) : [item.id];
    if (!isAlreadyInGroup) applySelectionClick(e, item.id);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    setDraggingId(item.id);
    const startX = e.clientX, startY = e.clientY;
    const initialPositions = dragIds.map((id) => {
      const found = items.find((it) => it.id === id);
      const ox = Number.isFinite(found?.x) ? found.x : 20;
      const oy = Number.isFinite(found?.y) ? found.y : 20;
      return { id, origX: ox, origY: oy, latestX: ox, latestY: oy };
    });
    let hoveredShape = null;

    const onMove = (moveEvt) => {
      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect || canvasRect.width <= 0 || canvasRect.height <= 0) return;
      const dxPct = ((moveEvt.clientX - startX) / canvasRect.width) * 100;
      const dyPct = ((moveEvt.clientY - startY) / canvasRect.height) * 100;
      initialPositions.forEach((pos) => {
        const node = canvasRef.current?.querySelector(`[data-canvas-el="${pos.id}"]`);
        if (node) { node.style.left = `${clampPct(pos.origX + dxPct)}%`; node.style.top = `${clampPct(pos.origY + dyPct)}%`; }
      });

      let activeGuideX = null, activeGuideY = null, snapOffsetX = 0, snapOffsetY = 0;
      if (!moveEvt.altKey && initialPositions.length > 0) {
        const groupBounds = getCombinedBounds(initialPositions.map((p) => p.id), canvasRef.current);
        if (groupBounds) {
          const cx = canvasRect.left + canvasRect.width / 2, cy = canvasRect.top + canvasRect.height / 2;
          if (Math.abs(groupBounds.centerX - cx) <= SNAP_PX_THRESHOLD) { snapOffsetX = ((cx - groupBounds.centerX) / canvasRect.width) * 100; activeGuideX = 50; }
          else if (Math.abs(groupBounds.left - canvasRect.left) <= SNAP_PX_THRESHOLD) { snapOffsetX = ((canvasRect.left - groupBounds.left) / canvasRect.width) * 100; activeGuideX = 0; }
          if (Math.abs(groupBounds.centerY - cy) <= SNAP_PX_THRESHOLD) { snapOffsetY = ((cy - groupBounds.centerY) / canvasRect.height) * 100; activeGuideY = 50; }
          else if (Math.abs(groupBounds.top - canvasRect.top) <= SNAP_PX_THRESHOLD) { snapOffsetY = ((canvasRect.top - groupBounds.top) / canvasRect.height) * 100; activeGuideY = 0; }
        }
      }
      setGuides({ xPct: activeGuideX, yPct: activeGuideY });

      initialPositions.forEach((pos) => {
        pos.latestX = clampPct(pos.origX + dxPct + snapOffsetX);
        pos.latestY = clampPct(pos.origY + dyPct + snapOffsetY);
        const node = canvasRef.current?.querySelector(`[data-canvas-el="${pos.id}"]`);
        if (node) { node.style.left = `${pos.latestX}%`; node.style.top = `${pos.latestY}%`; }
      });

      if (item.kind === "image" && dragIds.length === 1) {
        hoveredShape = findOverlappingShape(item.id, moveEvt.clientX, moveEvt.clientY);
        setDropTargetShapeId(hoveredShape ? hoveredShape.id : null);
      }
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setDraggingId(null); setDropTargetShapeId(null); setGuides({ xPct: null, yPct: null });
      if (typeof onUpdateProps === "function") {
        let nextItems = items.map((el) => {
          const pos = initialPositions.find((p) => p.id === el.id);
          return pos && (pos.latestX !== pos.origX || pos.latestY !== pos.origY) ? { ...el, x: pos.latestX, y: pos.latestY } : el;
        });
        if (item.kind === "image" && hoveredShape) {
          const shapeNode = canvasRef.current?.querySelector(`[data-canvas-el="${hoveredShape.id}"]`);
          const sRect = shapeNode?.getBoundingClientRect(), cRect = canvasRef.current?.getBoundingClientRect();
          const sW = Number(hoveredShape.width) || (sRect ? Math.round(sRect.width) : 160);
          const sH = Number(hoveredShape.height) || (sRect ? Math.round(sRect.height) : 140);
          const sX = sRect && cRect && cRect.width > 0 ? Math.round(((sRect.left - cRect.left) / cRect.width) * 1000) / 10 : hoveredShape.x;
          const sY = sRect && cRect && cRect.height > 0 ? Math.round(((sRect.top - cRect.top) / cRect.height) * 1000) / 10 : hoveredShape.y;
          nextItems = nextItems.map((el) => el.id === item.id ? { ...el, x: sX, y: sY, width: sW, height: sH, clippedShapeKind: hoveredShape.kind, clippedShapeRadius: hoveredShape.radius ?? 14, clippedBorderColor: hoveredShape.borderColor || "transparent", clippedBorderWidth: hoveredShape.borderWidth ?? 0, clippedBorderStyle: hoveredShape.borderStyle || "none" } : el);
        }
        applyElementsChange(nextItems);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleResizeDown = (e, item, dir) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    commitSelection([item.id], item.id);
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    const node = canvasRef.current?.querySelector(`[data-canvas-el="${item.id}"]`);
    if (!canvasRect || !node || canvasRect.width <= 0 || canvasRect.height <= 0) return;

    const elRect = node.getBoundingClientRect();
    const startX = e.clientX, startY = e.clientY;
    const origX = Number.isFinite(item.x) ? item.x : 15, origY = Number.isFinite(item.y) ? item.y : 15;
    const origW = Math.min(canvasRect.width, Number(item.width) || Math.round(elRect.width) || 180);
    const origH = Math.min(canvasRect.height, Number(item.height) > 0 ? Number(item.height) : Math.round(elRect.height) || 80);
    const aspectRatio = origW / Math.max(1, origH);
    const minW = 24, minH = item.kind === "line" ? 6 : 20;
    let latestX = origX, latestY = origY, latestW = origW, latestH = origH;
    setResizingState({ id: item.id, width: origW, height: origH });

    const onMove = (moveEvt) => {
      const dx = moveEvt.clientX - startX, dy = moveEvt.clientY - startY;
      let nextW = origW, nextH = origH, nextX = origX, nextY = origY;
      if (dir.includes("e")) nextW = Math.max(minW, Math.round(origW + dx));
      if (dir.includes("w")) { const cdx = Math.min(dx, origW - minW); nextW = Math.max(minW, Math.round(origW - cdx)); nextX = clampPct(origX + (cdx / canvasRect.width) * 100); }
      if (dir.includes("s")) nextH = Math.max(minH, Math.round(origH + dy));
      if (dir.includes("n")) { const cdy = Math.min(dy, origH - minH); nextH = Math.max(minH, Math.round(origH - cdy)); nextY = clampPct(origY + (cdy / canvasRect.height) * 100); }
      if (moveEvt.shiftKey && item.kind !== "line") {
        if (dir === "n" || dir === "s") nextW = Math.max(minW, Math.round(nextH * aspectRatio));
        else nextH = Math.max(minH, Math.round(nextW / aspectRatio));
      }
      nextW = Math.min(nextW, Math.max(minW, Math.round(canvasRect.width * (1 - nextX / 100))));
      nextH = Math.min(nextH, Math.max(minH, Math.round(canvasRect.height * (1 - nextY / 100))));

      if (!moveEvt.altKey) {
        node.style.left = `${nextX}%`; node.style.top = `${nextY}%`; node.style.width = `${nextW}px`; node.style.height = `${nextH}px`;
        const curRect = node.getBoundingClientRect();
        setGuides((prev) => ({ ...prev, xPct: Math.abs(curRect.left + curRect.width / 2 - (canvasRect.left + canvasRect.width / 2)) <= SNAP_PX_THRESHOLD ? 50 : null }));
      }
      latestX = nextX; latestY = nextY; latestW = nextW; latestH = nextH;
      node.style.left = `${nextX}%`; node.style.top = `${nextY}%`; node.style.width = `${nextW}px`; node.style.height = `${nextH}px`;
      setResizingState({ id: item.id, width: nextW, height: nextH });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp);
      setResizingState(null); setGuides({ xPct: null, yPct: null });
      updateElement(item.id, { x: latestX, y: latestY, width: latestW, height: latestH });
    };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
  };

  const renderTopContextualToolbar = () => null;

  return (
    <section ref={canvasRef} onClick={(e) => { if (editingId) { setEditingId(null); return; } if (!e.shiftKey) commitSelection([], null); }} style={{ backgroundColor: bgColor || "#ffffff", backgroundImage: bgImage ? `url(${bgImage})` : undefined, minHeight: "520px" }} className="relative w-full overflow-visible bg-cover bg-center select-none">
      {renderTopContextualToolbar(hideFloatingToolbar)}
      {guides.xPct !== null && <div style={{ left: `${guides.xPct}%` }} className="pointer-events-none absolute inset-y-0 z-40 w-px border-l border-dashed border-[#2563EB]/80" />}
      {guides.yPct !== null && <div style={{ top: `${guides.yPct}%` }} className="pointer-events-none absolute inset-x-0 z-40 h-px border-t border-dashed border-[#2563EB]/80" />}

      {items.length === 0 && (
        <div className="pointer-events-none flex min-h-[520px] items-center justify-center p-8 text-center">
          <div className="rounded-xl border border-dashed border-slate-300 bg-white/80 px-6 py-4 text-xs font-medium text-slate-500">
            Blank Canvas — double-click any text on the canvas to edit directly, drag images onto shapes to clip inside them, or Shift+Click to multi-select.
          </div>
        </div>
      )}

      {items.map((item, idx) => {
        const kind = item.kind || "text", isText = kind === "text", isImage = kind === "image", isLine = kind === "line";
        const widthPx = Number(item.width) || (isText ? 260 : isImage ? 220 : isLine ? 220 : kind === "pill" ? 200 : 140);
        const heightPx = Number(item.height) || (isLine ? 14 : isImage ? 160 : kind === "pill" ? 56 : isText ? 0 : 140);
        const activeW = resizingState?.id === item.id ? resizingState.width : widthPx;
        const activeH = resizingState?.id === item.id ? resizingState.height : heightPx;
        const rawFontSize = Number(item.fontSize); const fontSizePx = Number.isFinite(rawFontSize) && rawFontSize > 0 ? Math.max(10, rawFontSize) : 24;
        const opacityVal = Number.isFinite(Number(item.opacity)) ? Math.max(0, Math.min(1, Number(item.opacity))) : 1;
        const cornerRadiusPx = Number(item.radius ?? 14);
        const borderWidthPx = Number(item.borderWidth ?? 2);
        const borderStyle = item.borderStyle || (item.borderColor && item.borderColor !== "transparent" ? "solid" : "none");
        const hasTextBorder = isText && borderStyle !== "none" && borderWidthPx > 0;
        const isEditing = editingId === item.id, isSelected = activeIds.includes(item.id), isDropTarget = dropTargetShapeId === item.id;
        const curveAmount = isText ? Number(item.curveAmount ?? 0) : 0;
        const isCurved = isText && curveAmount !== 0 && !isEditing;
        const showHandles = isSelected && activeIds.length === 1 && !isEditing;
        const clipSpec = isImage && item.clippedShapeKind ? buildShapeClipData(item.clippedShapeKind, activeW, activeH, item.clippedShapeRadius ?? cornerRadiusPx) : null;
        const vAlignCss = item.verticalAlign === "top" ? "flex-start" : item.verticalAlign === "bottom" ? "flex-end" : "center";

        return (
          <div
            key={item.id}
            data-canvas-el={item.id}
            onPointerDown={(e) => handlePointerDown(e, item)}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => {
              if (!isText) return;
              e.stopPropagation();
              commitSelection([item.id], item.id);
              setEditingId(item.id);
            }}
            style={{
              left: `${Number.isFinite(item.x) ? item.x : 15}%`,
              top: `${Number.isFinite(item.y) ? item.y : 15}%`,
              width: `${widthPx}px`,
              height: heightPx > 0 ? `${heightPx}px` : "auto",
              zIndex: idx + 10,
              opacity: opacityVal,
              backgroundColor: isText ? item.fillColor || "transparent" : isImage && !item.image ? "#e2e8f0" : "transparent",
              color: item.textColor || "#111827",
              border: hasTextBorder ? `${borderWidthPx}px ${borderStyle} ${item.borderColor || "#111827"}` : undefined,
              borderRadius: isText ? `${cornerRadiusPx}px` : undefined,
              fontSize: isText ? `${fontSizePx}px` : undefined,
              cursor: isEditing ? "text" : draggingId === item.id ? "grabbing" : "grab",
            }}
            className={`absolute flex min-w-0 items-center justify-center overflow-hidden ${isDropTarget ? "ring-3 ring-emerald-500" : isEditing ? "ring-2 ring-[#7C3AED]" : isSelected ? "ring-2 ring-[#2563EB]" : "hover:ring-2 hover:ring-[#2563EB]/60"}`}
          >
            {isText ? (
              isCurved ? (
                <CurvedTextSvg
                  id={item.id}
                  text={item.text}
                  widthPx={activeW}
                  fontSizePx={fontSizePx}
                  curveAmount={curveAmount}
                  textColor={item.textColor}
                  fontFamily={item.fontFamily}
                  fontWeight={item.fontWeight}
                  fontStyle={item.fontStyle}
                  textDecoration={item.textDecoration}
                  textTransform={item.textTransform}
                  textAlign={item.textAlign || "left"}
                  letterSpacing={item.letterSpacing}
                />
              ) : (
                <div
                  ref={(el) => { if (el) editableRefs.current[item.id] = el; else delete editableRefs.current[item.id]; }}
                  contentEditable={isEditing}
                  suppressContentEditableWarning
                  onPointerDown={(e) => { if (isEditing) e.stopPropagation(); }}
                  onClick={(e) => { if (isEditing) e.stopPropagation(); }}
                  onBlur={(e) => {
                    const elNode = e.currentTarget;
                    if (cancelEditRef.current) {
                      cancelEditRef.current = false;
                      elNode.innerText = item.text || "Editable Text";
                      setEditingId(null);
                      return;
                    }
                    const nextText = (elNode.innerText || "").replace(/\u00A0/g, " ");
                    setEditingId(null);
                    if (nextText.trim() && nextText !== item.text) {
                      updateElement(item.id, { text: nextText });
                    } else if (!nextText.trim()) {
                      elNode.innerText = item.text || "Editable Text";
                    }
                  }}
                  onKeyDown={(e) => {
                    if (!isEditing) return;
                    e.stopPropagation();
                    if (e.key === "Escape") {
                      e.preventDefault();
                      cancelEditRef.current = true;
                      e.currentTarget.blur();
                    } else if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      e.currentTarget.blur();
                    }
                  }}
                  style={{
                    fontFamily: item.fontFamily || "Inter, sans-serif",
                    fontWeight: item.fontWeight ?? 700,
                    fontStyle: item.fontStyle || "normal",
                    textDecoration: item.textDecoration || "none",
                    textTransform: item.textTransform || "none",
                    textAlign: item.textAlign || "left",
                    letterSpacing: item.letterSpacing !== undefined && item.letterSpacing !== "" ? `${Number(item.letterSpacing)}px` : "normal",
                    lineHeight: Number(item.lineHeight) > 0 ? Number(item.lineHeight) : 1.35,
                    overflowWrap: "break-word",
                    wordBreak: "normal",
                    minWidth: 0,
                    width: "100%",
                    whiteSpace: "pre-wrap",
                  }}
                  className={`h-full min-w-0 w-full px-2.5 py-1.5 outline-none ${isEditing ? "cursor-text select-text" : "cursor-grab select-none"}`}
                >
                  {item.text || "Editable Text"}
                </div>
              )
            ) : isImage ? (
              <div style={{ width: "100%", height: "100%", clipPath: clipSpec?.clipPath, borderRadius: clipSpec?.clipPath ? undefined : `${clipSpec?.borderRadiusPx ?? cornerRadiusPx}px`, overflow: "hidden" }} className="relative flex h-full w-full items-center justify-center">
                {item.image ? <img src={item.image} alt={item.label || "Canvas image"} draggable={false} className="pointer-events-none h-full w-full object-cover" /> : <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-slate-400 bg-slate-100 p-2 text-center text-[11px] font-semibold text-slate-500">Upload or paste image URL in inspector</div>}
              </div>
            ) : (
              <ShapePreviewSvg kind={kind} widthPx={activeW} heightPx={activeH} fillColor={item.fillColor || "#2563EB"} borderColor={item.borderColor || "#111827"} borderWidthPx={borderWidthPx} borderStyle={borderStyle} radius={cornerRadiusPx} />
            )}

            {showHandles && (
              <>
                {RESIZE_HANDLES.map((h) => <span key={h.dir} data-resize-handle={h.dir} onPointerDown={(e) => handleResizeDown(e, item, h.dir)} style={{ cursor: h.cursor }} className={`absolute z-30 border-2 border-[#2563EB] bg-white shadow-xs transition-transform hover:scale-125 hover:bg-[#2563EB] ${h.className}`} />)}
                {resizingState?.id === item.id && <span className="pointer-events-none absolute -bottom-7 left-1/2 z-30 -translate-x-1/2 rounded bg-[#111827] px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap text-white shadow">{resizingState.width} × {resizingState.height}px</span>}
              </>
            )}
          </div>
        );
      })}
    </section>
  );
}