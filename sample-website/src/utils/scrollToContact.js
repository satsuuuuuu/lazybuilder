export function scrollToContact(event, targetHref = "#contact") {
  if (event && typeof event.preventDefault === "function") {
    event.preventDefault();
  }

  const rawId = String(targetHref || "#contact").replace(/^#/, "") || "contact";
  const scopeRoot = event?.currentTarget?.closest("main") || document;

  const targetEl =
    scopeRoot.querySelector(`#${CSS.escape(rawId)}`) ||
    document.getElementById(rawId) ||
    scopeRoot.querySelector('[data-lb-contact-section="true"]') ||
    document.querySelector('[data-lb-contact-section="true"]');

  if (!targetEl) return false;

  const scroller = event?.currentTarget?.closest("main");
  if (scroller && scroller.scrollHeight > scroller.clientHeight + 10) {
    const scrollerRect = scroller.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const topPos = scroller.scrollTop + (targetRect.top - scrollerRect.top) - 16;
    scroller.scrollTo({ top: Math.max(0, topPos), behavior: "smooth" });
  } else {
    targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return true;
}
