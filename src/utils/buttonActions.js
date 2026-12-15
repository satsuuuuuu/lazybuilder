import { scrollToContact } from "./scrollToContact";

export const BUTTON_ACTION_OPTIONS = [
  { value: "scroll_contact", label: "Scroll to Contact (#contact)" },
  { value: "scroll_section", label: "Scroll to Section (#id)" },
  { value: "scroll_top", label: "Scroll to Top of Page" },
  { value: "external_url", label: "Open URL (New Tab)" },
  { value: "same_tab_url", label: "Open URL (Same Tab)" },
  { value: "mailto", label: "Send Email (mailto:)" },
  { value: "tel", label: "Call Phone (tel:)" },
];

export function slugifySectionId(raw = "", fallback = "section") {
  const clean = String(raw || "")
    .toLowerCase()
    .replace(/^#/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || fallback;
}

export function getSectionAnchorId(sec, index = 0) {
  if (!sec) return `section-${index + 1}`;
  if (typeof sec.props?.sectionId === "string" && sec.props.sectionId.trim()) {
    return slugifySectionId(sec.props.sectionId, `section-${index + 1}`);
  }
  return slugifySectionId(sec.type || sec.id, `section-${index + 1}`);
}

export function isButtonPropKey(key = "") {
  const k = String(key).toLowerCase();
  return (
    k.includes("cta") ||
    k.includes("button") ||
    k.startsWith("book") ||
    k.includes("consultation") ||
    k.includes("treatments") ||
    k.includes("submit")
  );
}

export function getButtonActionConfig(props, propKey) {
  const map = props?.buttonActions && typeof props.buttonActions === "object" ? props.buttonActions : {};
  const existing = map[propKey];
  if (existing && typeof existing === "object") {
    return {
      action: existing.action || "scroll_contact",
      target: typeof existing.target === "string" ? existing.target : "#contact",
    };
  }
  const fallbackHref =
    typeof props?.ctaHref === "string" && props.ctaHref.trim() ? props.ctaHref.trim() : "#contact";
  return {
    action: fallbackHref.startsWith("http") ? "external_url" : "scroll_contact",
    target: fallbackHref,
  };
}

export function runConfiguredButtonAction(event, props, propKey, allSections = []) {
  const cfg = getButtonActionConfig(props, propKey);
  const rawTarget = (cfg.target || "").trim();

  if (cfg.action === "scroll_top") {
    event?.preventDefault?.();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }

  if (cfg.action === "scroll_contact") {
    const selector = rawTarget && rawTarget.startsWith("#") ? rawTarget : "#contact";
    if (event) {
      scrollToContact(event, selector);
    } else {
      const el = document.querySelector(selector);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return true;
  }

  if (cfg.action === "scroll_section") {
    event?.preventDefault?.();
    const idClean = rawTarget.replace(/^#/, "");
    if (!idClean) return false;
    const byId = document.getElementById(idClean) || document.querySelector(`[data-section-anchor="${idClean}"]`);
    if (byId) {
      byId.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    }
    const matchedSec = allSections.find(
      (s, i) => getSectionAnchorId(s, i) === idClean || s.id === idClean || s.type === idClean
    );
    if (matchedSec) {
      const secEl = document.querySelector(`[data-lb-section-id="${matchedSec.id}"]`);
      secEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return true;
  }

  if (cfg.action === "external_url") {
    if (!rawTarget) return false;
    event?.preventDefault?.();
    const href = /^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`;
    window.open(href, "_blank", "noopener,noreferrer");
    return true;
  }

  if (cfg.action === "same_tab_url") {
    if (!rawTarget) return false;
    event?.preventDefault?.();
    const href = /^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`;
    window.location.assign(href);
    return true;
  }

  if (cfg.action === "mailto") {
    if (!rawTarget) return false;
    event?.preventDefault?.();
    window.location.href = rawTarget.startsWith("mailto:") ? rawTarget : `mailto:${rawTarget}`;
    return true;
  }

  if (cfg.action === "tel") {
    if (!rawTarget) return false;
    event?.preventDefault?.();
    window.location.href = rawTarget.startsWith("tel:") ? rawTarget : `tel:${rawTarget}`;
    return true;
  }

  return false;
}
