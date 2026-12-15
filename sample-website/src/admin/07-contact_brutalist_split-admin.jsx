export const SECTION_ADMIN_META = {
  sectionIndex: 6,
  sectionId: "sec_1797333916898",
  sectionType: "contact_brutalist_split",
  imageKeys: ["bgImage"],
  textKeys: ["headlineLine1","headlineLine2","subHeadingLine1","subHeadingLine2","phoneValue","emailValue","officeAddress","submitText","accentColor","formBgColor"],
  collectionKey: "items",
};

export function ContactBrutalistSplitSection7Admin({ section, onChangeSection }) {
  const currentProps = section?.props || {};

  const updateField = (key, value) => {
    onChangeSection({
      ...section,
      props: { ...currentProps, [key]: value },
    });
  };

  return (
    <div data-lb-section-admin={"sec_1797333916898"} className="space-y-3 rounded-xl border-2 border-stone-900 bg-white p-4">
      <div className="flex items-center justify-between">
        <strong className="text-xs font-extrabold uppercase">
          Section 7 Admin ({SECTION_ADMIN_META.sectionType})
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
