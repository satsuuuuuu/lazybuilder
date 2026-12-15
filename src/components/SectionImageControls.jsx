import { ImagePlus, Plus, Trash2, Upload } from "lucide-react";
import { compressImageFile } from "../utils/imageHelpers";

function getListKey(props) {
  if (!props || typeof props !== "object") return null;
  if (Array.isArray(props.products)) return "products";
  if (Array.isArray(props.cards)) return "cards";
  if (Array.isArray(props.items)) return "items";
  if (Array.isArray(props.slides)) return "slides";
  return null;
}

function getSectionImageKeys(props) {
  const keys = Object.keys(props || {}).filter((k) => k.toLowerCase().includes("image"));
  if (!keys.includes("bgImage")) keys.push("bgImage");
  return keys;
}

export function SectionImageControls({ section, onUpdateProps }) {
  if (!section?.props) return null;
  const props = section.props;
  const imageKeys = getSectionImageKeys(props);
  const listKey = getListKey(props);
  const listItems = listKey ? props[listKey] || [] : [];

  const handleImageFile = (file, onDataUrl) => {
    if (!file) return;
    compressImageFile(file).then(onDataUrl);
  };

  const handleAddImageSlotOrItem = () => {
    if (!listKey) {
      const slotKey = `extraImage_${Date.now()}`;
      onUpdateProps(section.id, { [slotKey]: "" });
      return;
    }
    const currentArr = Array.isArray(props[listKey]) ? props[listKey] : [];
    const base = currentArr[0] || {
      id: `img_${Date.now()}`,
      title: "New Section Image",
      description: "Custom section image",
      image: "",
    };
    const nextEntry = {
      ...structuredClone(base),
      id: `img_${Date.now()}`,
      title: "New Section Image",
    };
    onUpdateProps(section.id, {
      [listKey]: [...currentArr, nextEntry],
    });
  };

  return (
    <div className="space-y-3 rounded-xl border-2 border-[#111827] bg-[#F4F5F7] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#111827] uppercase">
          <ImagePlus className="size-3.5 text-[#2563EB]" />
          Section Images
        </span>
        <button
          type="button"
          onClick={handleAddImageSlotOrItem}
          className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111827] bg-[#2563EB] px-2 py-1 text-[10px] font-bold text-white shadow-[1px_1px_0px_#111827] hover:bg-blue-700"
        >
          <Plus className="size-3" />
          Add Image
        </button>
      </div>

      {imageKeys.map((imgKey) => {
        const currentSrc = typeof props[imgKey] === "string" ? props[imgKey] : "";
        return (
          <div
            key={imgKey}
            className="space-y-2 rounded-lg border border-slate-300 bg-white p-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-700">{imgKey}</span>
              {currentSrc && (
                <button
                  type="button"
                  onClick={() => onUpdateProps(section.id, { [imgKey]: "" })}
                  className="text-[10px] font-bold text-[#EF4444] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            {currentSrc && (
              <img
                src={currentSrc}
                alt={imgKey}
                className="h-20 w-full rounded-md border border-slate-200 object-cover"
              />
            )}

            <input
              type="text"
              placeholder="Paste image URL or upload below"
              value={currentSrc}
              onChange={(e) => onUpdateProps(section.id, { [imgKey]: e.target.value })}
              className="w-full rounded-lg border border-[#111827] bg-[#F4F5F7] px-2 py-1 text-xs text-[#111827]"
            />

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[#111827] bg-white px-2.5 py-1 text-[11px] font-bold text-[#111827] shadow-[1px_1px_0px_#111827] hover:bg-blue-50">
              <Upload className="size-3 text-[#2563EB]" />
              Replace / Upload Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  handleImageFile(file, (dataUrl) => {
                    onUpdateProps(section.id, { [imgKey]: dataUrl });
                  });
                }}
              />
            </label>
          </div>
        );
      })}

      {listKey && listItems.length > 0 && (
        <div className="space-y-2 border-t border-slate-300 pt-2">
          <p className="text-[10px] font-extrabold tracking-wider text-slate-600 uppercase">
            {listKey} Images ({listItems.length})
          </p>
          {listItems.map((item, idx) => (
            <div
              key={item.id || idx}
              className="space-y-1.5 rounded-lg border border-slate-300 bg-white p-2"
            >
              <div className="flex items-center justify-between">
                <span className="truncate text-[11px] font-bold text-[#111827]">
                  #{idx + 1} {item.title || "Item"}
                </span>
                <button
                  type="button"
                  aria-label="Remove item"
                  onClick={() => {
                    const next = listItems.filter((_, i) => i !== idx);
                    onUpdateProps(section.id, { [listKey]: next });
                  }}
                  className="text-[#EF4444] hover:opacity-80"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
              {item.image && (
                <img
                  src={item.image}
                  alt={item.title || `Item ${idx + 1}`}
                  className="h-16 w-full rounded object-cover"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#111827] bg-[#F4F5F7] px-2 py-1 text-[10px] font-bold text-[#111827] hover:bg-blue-50">
                <Upload className="size-3 text-[#2563EB]" />
                Change Item Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    handleImageFile(file, (dataUrl) => {
                      const next = [...listItems];
                      next[idx] = { ...item, image: dataUrl };
                      onUpdateProps(section.id, { [listKey]: next });
                    });
                  }}
                />
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

