import { useEffect, useRef } from "react";

const FIELD_SELECTORS = {
  title: "h1",
  heading: "h2",
  headlineBefore: "h2",
  subtitle: "header p, section > div > p, .lb-hero-stagger:nth-of-type(2), p",
  subheading: "header p, section > div > p, p",
  body: "p",
  badge: "span",
  ctaText: "a, button",
};

export function StyledSectionWrapper({ props, anchorId, children }) {
  const ref = useRef(null);
  const stylesMap = props?.textStyles || {};
  const resolvedId =
    anchorId ||
    (typeof props?.sectionId === "string" && props.sectionId.trim()
      ? props.sectionId.trim().replace(/^#/, "")
      : undefined);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    root.querySelectorAll("[data-lb-styled]").forEach((el) => {
      el.style.fontFamily = "";
      el.style.fontWeight = "";
      el.style.fontSize = "";
      el.style.color = "";
      el.removeAttribute("data-lb-styled");
    });

    Object.entries(stylesMap).forEach(([fieldKey, st]) => {
      if (!st || (!st.fontFamily && !st.fontWeight && !st.fontSize && !st.color)) return;
      const rawVal = typeof props[fieldKey] === "string" ? props[fieldKey].trim() : "";
      let target = null;

      if (rawVal) {
        const candidates = root.querySelectorAll("h1, h2, h3, p, span, a, button, em");
        for (const el of candidates) {
          if (el.textContent && el.textContent.trim().includes(rawVal) && el.children.length <= 2) {
            target = el;
            break;
          }
        }
      }

      if (!target && FIELD_SELECTORS[fieldKey]) {
        target = root.querySelector(FIELD_SELECTORS[fieldKey]);
      }

      if (target) {
        target.setAttribute("data-lb-styled", fieldKey);
        if (st.fontFamily) target.style.setProperty("font-family", `"${st.fontFamily}", sans-serif`, "important");
        if (st.fontWeight) target.style.setProperty("font-weight", st.fontWeight, "important");
        if (st.fontSize) target.style.setProperty("font-size", `${st.fontSize}px`, "important");
        if (st.color) target.style.setProperty("color", st.color, "important");
      }
    });
  }, [props, stylesMap]);

  return (
    <div
      ref={ref}
      id={resolvedId}
      data-section-anchor={resolvedId}
      className="scroll-mt-4"
    >
      {children}
    </div>
  );
}
