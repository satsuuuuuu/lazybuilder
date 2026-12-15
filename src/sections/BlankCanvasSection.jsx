import { useRef, useState } from "react";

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

function buildShapeClipData(kind, widthPx, heightPx, radius = 14) {
  const w = Math.max(24, widthPx);
  const h = Math.max(14, heightPx);
  if (kind === "circle") {
    return {
      clipPath: "ellipse(50% 50% at 50% 50%)",
      svgRender: (fill, stroke, strokeW, dashArray) => (
        <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
          <ellipse cx={w / 2} cy={h / 2} rx={Math.max(4, w / 2 - 1)} ry={Math.max(4, h / 2 - 1)} fill={fill} stroke={stroke} strokeWidth={strokeW} strokeDasharray={dashArray} vectorEffect="non-scaling-stroke" />
        </svg>
      ),
    };
  }
  if (kind === "triangle") {
    return {
      clipPath: "polygon(50% 2%, 98% 98%, 2% 98%)",
      svgRender: (fill, stroke, strokeW, dashArray) => (
        <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
          <polygon points={`${w / 2},2 ${w - 2},${h - 2} 2,${h - 2}`} fill={fill} stroke={stroke} strokeWidth={strokeW} strokeDasharray={dashArray} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      ),
    };
  }
  if (kind === "diamond") {
    return {
      clipPath: "polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)",
      svgRender: (fill, stroke, strokeW, dashArray) => (
        <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
          <polygon points={`${w / 2},2 ${w - 2},${h / 2} ${w / 2},${h - 2} 2,${h / 2}`} fill={fill} stroke={stroke} strokeWidth={strokeW} strokeDasharray={dashArray} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      ),
    };
  }
  const maxR = Math.min(w, h) / 2;
  const r = kind === "pill" || kind === "line" ? maxR : Math.max(0, Math.min(maxR, Number(radius ?? 14)));
  return {
    clipPath: undefined,
    borderRadiusPx: r,
    svgRender: (fill, stroke, strokeW, dashArray) => (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: fill,
          borderRadius: `${r}px`,
          border: strokeW > 0 ? `${strokeW}px ${dashArray ? "dashed" : "solid"} ${stroke}` : "none",
          boxSizing: "border-box",
        }}
      />
    ),
  };
}

function ShapePreviewSvg({ kind, widthPx, heightPx, fillColor, borderColor, borderWidthPx = 2, borderStyle = "solid", radius = 14 }) {
  const hasBorder = borderStyle !== "none" && borderColor && borderColor !== "transparent" && Number(borderWidthPx) > 0;
  const strokeW = hasBorder ? Math.max(1, Number(borderWidthPx)) : 0;
  const fill = fillColor && fillColor !== "transparent" ? fillColor : "#2563EB";
  const stroke = hasBorder ? borderColor : "none";
  const dashArray = borderStyle === "dashed" ? `${Math.max(6, strokeW * 3)} ${Math.max(4, strokeW * 2)}` : undefined;
  const spec = buildShapeClipData(kind, widthPx, heightPx, radius);
  return spec.svgRender(fill, stroke, strokeW, dashArray);
}

export function BlankCanvasSection({
  bgColor = "#ffffff",
  bgImage = "",
  elements = [],
  selectedElementId = null,
  selectedElementIds = [],
  onSelectElement,
  onSelectElements,
  onUpdateProps,
}) {
  const canvasRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dropTargetShapeId, setDropTargetShapeId] = useState(null);
  const [resizingState, setResizingState] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const items = Array.isArray(elements) ? elements : [];
  const activeIds = Array.isArray(selectedElementIds) && selectedElementIds.length > 0
    ? selectedElementIds
    : selectedElementId
    ? [selectedElementId]
    : [];

  const commitSelection = (nextIds, primaryId = null) => {
    const unique = Array.from(new Set((nextIds || []).filter(Boolean)));
    if (typeof onSelectElements === "function") {
      onSelectElements(unique);
    }
    if (typeof onSelectElement === "function") {
      const nextPrimary = primaryId !== null ? primaryId : unique[unique.length - 1] || null;
      onSelectElement(nextPrimary);
    }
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
    const next = items.map((el) => (el.id === id ? { ...el, ...patch } : el));
    onUpdateProps({ elements: next });
  };

  const findOverlappingShape = (draggedId, clientX, clientY) => {
    const shapeEls = items.filter((el) => el.id !== draggedId && el.kind && el.kind !== "text" && el.kind !== "image");
    for (let i = shapeEls.length - 1; i >= 0; i--) {
      const s = shapeEls[i];
      const node = canvasRef.current?.querySelector(`[data-canvas-el="${s.id}"]`);
      if (!node) continue;
      const r = node.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return s;
      }
    }
    return null;
  };

  const handlePointerDown = (e, item) => {
    if (editingId === item.id) return;
    if (e.button !== 0) return;
    if (e.target.closest?.("[data-resize-handle]")) return;
    e.stopPropagation();

    const isAlreadyInGroup = !e.shiftKey && activeIds.includes(item.id) && activeIds.length > 1;
    const dragIds = isAlreadyInGroup ? activeIds : e.shiftKey ? (activeIds.includes(item.id) ? activeIds : [...activeIds, item.id]) : [item.id];
    if (!isAlreadyInGroup) {
      applySelectionClick(e, item.id);
    }

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    setDraggingId(item.id);
    const startX = e.clientX;
    const startY = e.clientY;
    const initialPositions = dragIds.map((id) => {
      const found = items.find((it) => it.id === id);
      return {
        id,
        origX: Number.isFinite(found?.x) ? found.x : 20,
        origY: Number.isFinite(found?.y) ? found.y : 20,
        latestX: Number.isFinite(found?.x) ? found.x : 20,
        latestY: Number.isFinite(found?.y) ? found.y : 20,
      };
    });

    let hoveredShape = null;

    const onMove = (moveEvt) => {
      const dxPct = ((moveEvt.clientX - startX) / rect.width) * 100;
      const dyPct = ((moveEvt.clientY - startY) / rect.height) * 100;
      initialPositions.forEach((pos) => {
        pos.latestX = Math.max(0, Math.min(95, Math.round((pos.origX + dxPct) * 10) / 10));
        pos.latestY = Math.max(0, Math.min(95, Math.round((pos.origY + dyPct) * 10) / 10));
        const node = canvasRef.current?.querySelector(`[data-canvas-el="${pos.id}"]`);
        if (node) {
          node.style.left = `${pos.latestX}%`;
          node.style.top = `${pos.latestY}%`;
        }
      });

      if (item.kind === "image" && dragIds.length === 1) {
        hoveredShape = findOverlappingShape(item.id, moveEvt.clientX, moveEvt.clientY);
        setDropTargetShapeId(hoveredShape ? hoveredShape.id : null);
      }
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setDraggingId(null);
      setDropTargetShapeId(null);

      if (typeof onUpdateProps === "function") {
        let nextItems = items.map((el) => {
          const pos = initialPositions.find((p) => p.id === el.id);
          if (pos && (pos.latestX !== pos.origX || pos.latestY !== pos.origY)) {
            return { ...el, x: pos.latestX, y: pos.latestY };
          }
          return el;
        });

        if (item.kind === "image" && hoveredShape) {
          const shapeNode = canvasRef.current?.querySelector(`[data-canvas-el="${hoveredShape.id}"]`);
          const sRect = shapeNode?.getBoundingClientRect();
          const cRect = canvasRef.current?.getBoundingClientRect();
          const sW = Number(hoveredShape.width) || (sRect ? Math.round(sRect.width) : 160);
          const sH = Number(hoveredShape.height) || (sRect ? Math.round(sRect.height) : 140);
          const sX = sRect && cRect && cRect.width > 0 ? Math.round(((sRect.left - cRect.left) / cRect.width) * 1000) / 10 : hoveredShape.x;
          const sY = sRect && cRect && cRect.height > 0 ? Math.round(((sRect.top - cRect.top) / cRect.height) * 1000) / 10 : hoveredShape.y;
          nextItems = nextItems.map((el) =>
            el.id === item.id
              ? {
                  ...el,
                  x: sX,
                  y: sY,
                  width: sW,
                  height: sH,
                  clippedShapeKind: hoveredShape.kind,
                  clippedShapeRadius: hoveredShape.radius ?? 14,
                  clippedBorderColor: hoveredShape.borderColor || "transparent",
                  clippedBorderWidth: hoveredShape.borderWidth ?? 0,
                  clippedBorderStyle: hoveredShape.borderStyle || "none",
                }
              : el
          );
        }

        onUpdateProps({ elements: nextItems });
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleResizeDown = (e, item, dir) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    commitSelection([item.id], item.id);

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    const node = canvasRef.current?.querySelector(`[data-canvas-el="${item.id}"]`);
    if (!canvasRect || !node || canvasRect.width <= 0 || canvasRect.height <= 0) return;

    const elRect = node.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = Number.isFinite(item.x) ? item.x : 15;
    const origY = Number.isFinite(item.y) ? item.y : 15;
    const origW = Number(item.width) || Math.round(elRect.width) || 180;
    const origH = Number(item.height) > 0 ? Number(item.height) : Math.round(elRect.height) || 80;
    const minW = 24;
    const minH = item.kind === "line" ? 6 : 20;

    let latestX = origX;
    let latestY = origY;
    let latestW = origW;
    let latestH = origH;

    setResizingState({ id: item.id, width: origW, height: origH });

    const onMove = (moveEvt) => {
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;

      let nextW = origW;
      let nextH = origH;
      let nextX = origX;
      let nextY = origY;

      if (dir.includes("e")) {
        nextW = Math.max(minW, Math.round(origW + dx));
      }
      if (dir.includes("w")) {
        const clampedDx = Math.min(dx, origW - minW);
        nextW = Math.max(minW, Math.round(origW - clampedDx));
        nextX = Math.max(0, Math.round((origX + (clampedDx / canvasRect.width) * 100) * 10) / 10);
      }
      if (dir.includes("s")) {
        nextH = Math.max(minH, Math.round(origH + dy));
      }
      if (dir.includes("n")) {
        const clampedDy = Math.min(dy, origH - minH);
        nextH = Math.max(minH, Math.round(origH - clampedDy));
        nextY = Math.max(0, Math.round((origY + (clampedDy / canvasRect.height) * 100) * 10) / 10);
      }

      latestX = nextX;
      latestY = nextY;
      latestW = nextW;
      latestH = nextH;

      node.style.left = `${nextX}%`;
      node.style.top = `${nextY}%`;
      node.style.width = `${nextW}px`;
      node.style.height = `${nextH}px`;
      setResizingState({ id: item.id, width: nextW, height: nextH });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setResizingState(null);
      updateElement(item.id, {
        x: latestX,
        y: latestY,
        width: latestW,
        height: latestH,
      });
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <section
      ref={canvasRef}
      onClick={(e) => {
        if (!e.shiftKey) {
          commitSelection([], null);
        }
      }}
      style={{
        backgroundColor: bgColor || "#ffffff",
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
        minHeight: "520px",
      }}
      className="relative w-full overflow-hidden bg-cover bg-center select-none"
    >
      {items.length === 0 && (
        <div className="pointer-events-none flex min-h-[520px] items-center justify-center p-8 text-center">
          <div className="rounded-xl border border-dashed border-slate-300 bg-white/80 px-6 py-4 text-xs font-medium text-slate-500">
            Blank Canvas — add Text, Shapes, or Images from the right inspector, drag images onto shapes to clip inside them, or Shift+Click to multi-select.
          </div>
        </div>
      )}

      {items.map((item, idx) => {
        const kind = item.kind || "text";
        const isText = kind === "text";
        const isImage = kind === "image";
        const isLine = kind === "line";
        const widthPx = Number(item.width) || (isText ? 260 : isImage ? 220 : isLine ? 220 : kind === "pill" ? 200 : 140);
        const heightPx = Number(item.height) || (isLine ? 14 : isImage ? 160 : kind === "pill" ? 56 : isText ? 0 : 140);
        const activeW = resizingState?.id === item.id ? resizingState.width : widthPx;
        const activeH = resizingState?.id === item.id ? resizingState.height : heightPx;
        const fontSizePx = Number(item.fontSize) || 24;
        const opacityVal = Number.isFinite(Number(item.opacity)) ? Math.max(0, Math.min(1, Number(item.opacity))) : 1;
        const cornerRadiusPx = Number(item.radius ?? 14);
        const borderWidthPx = Number(item.borderWidth ?? 2);
        const borderStyle = item.borderStyle || (item.borderColor && item.borderColor !== "transparent" ? "solid" : "none");
        const hasTextBorder = isText && borderStyle !== "none" && borderWidthPx > 0;
        const isEditing = editingId === item.id;
        const isSelected = activeIds.includes(item.id);
        const isDropTarget = dropTargetShapeId === item.id;
        const showHandles = isSelected && activeIds.length === 1 && !isEditing;

        const clipSpec = isImage && item.clippedShapeKind
          ? buildShapeClipData(item.clippedShapeKind, activeW, activeH, item.clippedShapeRadius ?? cornerRadiusPx)
          : null;

        return (
          <div
            key={item.id}
            data-canvas-el={item.id}
            onPointerDown={(e) => handlePointerDown(e, item)}
            onClick={(e) => {
              e.stopPropagation();
            }}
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
              backgroundColor: isText ? (item.fillColor || "transparent") : isImage && !item.image ? "#e2e8f0" : "transparent",
              color: item.textColor || "#111827",
              border: hasTextBorder ? `${borderWidthPx}px ${borderStyle} ${item.borderColor || "#111827"}` : undefined,
              borderRadius: isText ? `${cornerRadiusPx}px` : undefined,
              fontSize: isText ? `${fontSizePx}px` : undefined,
              cursor: isEditing ? "text" : draggingId === item.id ? "grabbing" : "grab",
            }}
            className={`absolute flex items-center justify-center ${
              isDropTarget ? "ring-3 ring-emerald-500" : isSelected ? "ring-2 ring-[#2563EB]" : "hover:ring-2 hover:ring-[#2563EB]/60"
            }`}
          >
            {isText ? (
              <div
                contentEditable={isEditing}
                suppressContentEditableWarning
                onBlur={(e) => {
                  const nextText = (e.currentTarget.innerText || "").trim();
                  setEditingId(null);
                  if (nextText && nextText !== item.text) {
                    updateElement(item.id, { text: nextText });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    e.currentTarget.blur();
                  }
                }}
                className="h-full w-full px-2 py-1 font-bold leading-snug break-words outline-none"
              >
                {item.text || "Double-click to edit text"}
              </div>
            ) : isImage ? (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  clipPath: clipSpec?.clipPath,
                  borderRadius: clipSpec?.clipPath ? undefined : `${clipSpec?.borderRadiusPx ?? cornerRadiusPx}px`,
                  overflow: "hidden",
                }}
                className="relative flex h-full w-full items-center justify-center"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.label || "Canvas image"}
                    draggable={false}
                    className="h-full w-full object-cover pointer-events-none"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-slate-400 bg-slate-100 p-2 text-center text-[11px] font-semibold text-slate-500">
                    Upload or paste image URL in inspector
                  </div>
                )}
              </div>
            ) : (
              <ShapePreviewSvg
                kind={kind}
                widthPx={activeW}
                heightPx={activeH}
                fillColor={item.fillColor || "#2563EB"}
                borderColor={item.borderColor || "#111827"}
                borderWidthPx={borderWidthPx}
                borderStyle={borderStyle}
                radius={cornerRadiusPx}
              />
            )}

            {showHandles && (
              <>
                {RESIZE_HANDLES.map((h) => (
                  <span
                    key={h.dir}
                    data-resize-handle={h.dir}
                    onPointerDown={(e) => handleResizeDown(e, item, h.dir)}
                    style={{ cursor: h.cursor }}
                    className={`absolute z-30 border-2 border-[#2563EB] bg-white shadow-xs transition-transform hover:scale-125 hover:bg-[#2563EB] ${h.className}`}
                  />
                ))}

                {resizingState?.id === item.id && (
                  <span className="pointer-events-none absolute -bottom-7 left-1/2 z-30 -translate-x-1/2 rounded bg-[#111827] px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap text-white shadow">
                    {resizingState.width} × {resizingState.height}px
                  </span>
                )}
              </>
            )}
          </div>
        );
      })}
    </section>
  );
}