import JSZip from "jszip";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { SECTION_REGISTRY } from "../sections";

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function exportStandaloneZip(siteTitle, sections, cmsOptions = {}) {
  const zip = new JSZip();
  const passcodeHash = await sha256Hex(cmsOptions.passcode || "admin");
  const supabaseUrl = (cmsOptions.supabaseUrl || "").trim();
  const supabaseKey = (cmsOptions.supabaseKey || "").trim();

  const renderedBody = sections
    .map((sec) => {
      const def = SECTION_REGISTRY[sec.type];
      if (!def) return "";
      const html = renderToStaticMarkup(createElement(def.component, { ...sec.props, replayKey: 0 }));
      const ff = sec.props?.fontFamily ? `font-family:'${sec.props.fontFamily}',sans-serif;` : "";
      const tc = sec.props?.textColor ? `color:${sec.props.textColor};` : "";
      const tcClass = sec.props?.textColor ? ` class="[&_h1]:!text-inherit [&_h2]:!text-inherit [&_h3]:!text-inherit [&_p]:!text-inherit [&_span]:!text-inherit"` : "";
      return `<div data-lb-section-id="${sec.id}" data-lb-section-type="${sec.type}" style="${ff}${tc}"${tcClass}>${html}</div>`;
    })
    .join("\n");

  const initialPayload = {
    siteTitle: siteTitle || "LazyBuilder Site",
    passcodeHash,
    supabaseUrl,
    supabaseKey,
    sections,
  };

  const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${siteTitle || "LazyBuilder Site"}</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Fraunces:ital,wght@0,400;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;600&family=Inter:wght@400;500;600;700;800&family=Lexend+Mega:wght@400;500;600;700;800&family=Lexend:wght@400;500;600;700;800&family=Montserrat:wght@400;600;700;800&family=Outfit:wght@400;600;700;800&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;600;700&display=swap" />
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/ScrollTrigger.min.js"></script>
  <style>
    @keyframes marquee-left { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
    @keyframes marquee-right { 0% { transform: translateX(-50%); } 100% { transform: translateX(0%); } }
    .animate-marquee-left { animation: marquee-left 28s linear infinite; }
    .animate-marquee-right { animation: marquee-right 28s linear infinite; }
  </style>
</head>
<body class="antialiased bg-white text-slate-900">
  <main id="site-root" class="@container">${renderedBody}</main>
  <script id="lb-initial-config" type="application/json">${JSON.stringify(initialPayload)}</script>
  <script src="./animations.js"></script>
  <script src="./cms-backend.js"></script>
</body>
</html>`;

  const animationsJs = `window.lbInitAnimations = function () {
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".lb-hero-stagger", { y: 32, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out", clearProps: "transform" });
    gsap.from(".lb-spot-item", { y: 28, opacity: 0, duration: 0.85, stagger: 0.12, ease: "power3.out", clearProps: "transform" });
    document.querySelectorAll("[data-lb-scroll-arc]").forEach((sec) => {
      const items = gsap.utils.toArray(".lb-arc-card", sec);
      if (!items.length) return;
      const mid = (items.length - 1) / 2;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec,
          start: "top 65%",
          end: () => "+=" + Math.round(window.innerHeight * 1.5),
          scrub: 0.65,
          invalidateOnRefresh: true
        }
      });
      items.forEach((card, idx) => {
        const norm = mid > 0 ? (idx - mid) / mid : 0;
        tl.to(card, { x: norm * 42, y: Math.pow(Math.abs(norm), 1.75) * 125, rotation: norm * 24, ease: "none" }, 0);
      });
    });
    gsap.utils.toArray(".lb-grid-card, .lb-col-card, .lb-quad-card, .lb-hpair-item, .lb-namaido-card, .lb-np-card").forEach((card, i) => {
      gsap.from(card, {
        y: 36, opacity: 0, duration: 0.7, delay: (i % 3) * 0.12, ease: "power3.out", clearProps: "transform",
        scrollTrigger: { trigger: card, start: "top 86%", once: true }
      });
    });
  }
  document.querySelectorAll("button[aria-expanded]").forEach((btn) => {
    btn.onclick = () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      const panel = btn.nextElementSibling;
      if (panel) {
        panel.classList.toggle("grid-rows-[1fr]", !expanded);
        panel.classList.toggle("opacity-100", !expanded);
        panel.classList.toggle("grid-rows-[0fr]", expanded);
        panel.classList.toggle("opacity-0", expanded);
      }
    };
  });
  document.querySelectorAll("[data-carousel-slides]").forEach((stage) => {
    const slides = JSON.parse(stage.getAttribute("data-carousel-slides") || "[]");
    if (!slides.length) return;
    let idx = 0;
    const sec = stage.closest("section");
    const render = () => {
      const s = slides[idx];
      const img = stage.querySelector("[data-carousel-img]");
      const tag = stage.querySelector("[data-carousel-tag]");
      const title = stage.querySelector("[data-carousel-title]");
      const desc = stage.querySelector("[data-carousel-desc]");
      if (img) img.src = s.image;
      if (tag) tag.textContent = s.tag;
      if (title) title.textContent = s.title;
      if (desc) desc.textContent = s.description;
      if (window.gsap) gsap.fromTo(stage, { scale: 0.96, opacity: 0.5 }, { scale: 1, opacity: 1, duration: 0.55 });
    };
    const prevBtn = sec?.querySelector("[aria-label='Previous slide']");
    const nextBtn = sec?.querySelector("[aria-label='Next slide']");
    if (prevBtn) prevBtn.onclick = () => { idx = (idx - 1 + slides.length) % slides.length; render(); };
    if (nextBtn) nextBtn.onclick = () => { idx = (idx + 1) % slides.length; render(); };
  });
};
document.addEventListener("DOMContentLoaded", () => { window.lbInitAnimations(); });`;

  const cmsBackendJs = `(function () {
  const rawEl = document.getElementById("lb-initial-config");
  if (!rawEl) return;
  const baseCfg = JSON.parse(rawEl.textContent || "{}");
  const STORAGE_KEY = "lb_cms_state_" + (baseCfg.siteTitle || "default").toLowerCase().replace(/[^a-z0-9]+/g, "_");
  let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || baseCfg;
  let unlocked = false;
  let selectedSecId = state.sections?.[0]?.id || null;

  async function sha256(str) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function loadRemoteConfig() {
    if (!baseCfg.supabaseUrl || !baseCfg.supabaseKey) return;
    try {
      const res = await fetch(baseCfg.supabaseUrl + "/rest/v1/site_configs?site_key=eq." + encodeURIComponent(STORAGE_KEY) + "&select=payload", {
        headers: { apikey: baseCfg.supabaseKey, Authorization: "Bearer " + baseCfg.supabaseKey }
      });
      if (res.ok) {
        const rows = await res.json();
        if (rows?.[0]?.payload) {
          state = rows[0].payload;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          applyStateToDOM();
        }
      }
    } catch (_) {}
  }

  async function persistState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    applyStateToDOM();
    if (baseCfg.supabaseUrl && baseCfg.supabaseKey) {
      try {
        await fetch(baseCfg.supabaseUrl + "/rest/v1/site_configs", {
          method: "POST",
          headers: {
            apikey: baseCfg.supabaseKey,
            Authorization: "Bearer " + baseCfg.supabaseKey,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates"
          },
          body: JSON.stringify({ site_key: STORAGE_KEY, payload: state })
        });
      } catch (_) {}
    }
  }

  function applyStateToDOM() {
    document.title = state.siteTitle || "Site";
    (state.sections || []).forEach((sec) => {
      const wrap = document.querySelector('[data-lb-section-id="' + sec.id + '"]');
      if (!wrap) return;
      const sectionEl = wrap.querySelector("section, footer");
      if (sectionEl && sec.props) {
        if (sec.props.bgColor) sectionEl.style.backgroundColor = sec.props.bgColor;
        if (sec.props.textStyles) {
          Object.entries(sec.props.textStyles).forEach(([fk, st]) => {
            if (!st) return;
            const rawVal = typeof sec.props[fk] === "string" ? sec.props[fk].trim() : "";
            let target = null;
            if (rawVal) {
              for (const el of wrap.querySelectorAll("h1, h2, h3, p, span, a, button, em")) {
                if (el.textContent && el.textContent.trim().includes(rawVal) && el.children.length <= 2) { target = el; break; }
              }
            }
            if (target) {
              if (st.fontFamily) target.style.setProperty("font-family", '"' + st.fontFamily + '", sans-serif', "important");
              if (st.fontWeight) target.style.setProperty("font-weight", st.fontWeight, "important");
              if (st.fontSize) target.style.setProperty("font-size", st.fontSize + "px", "important");
              if (st.color) target.style.setProperty("color", st.color, "important");
            }
          });
        }
        wrap.style.fontFamily = sec.props.fontFamily ? '"' + sec.props.fontFamily + '", sans-serif' : "";
        wrap.style.color = sec.props.textColor || "";
        sectionEl.style.backgroundImage = sec.props.bgImage ? "url(" + sec.props.bgImage + ")" : "";
        const h1 = sectionEl.querySelector("h1");
        const h2 = sectionEl.querySelector("h2");
        if (h1 && sec.props.title) h1.textContent = sec.props.title;
        if (h2 && sec.props.heading) h2.textContent = sec.props.heading;
        const pLead = sectionEl.querySelector("p");
        if (pLead && (sec.props.subtitle || sec.props.subheading || sec.props.body)) {
          pLead.textContent = sec.props.subtitle || sec.props.subheading || sec.props.body;
        }
        const heroImg = sectionEl.querySelector(".lb-hero-media img, .lb-split-img img");
        if (heroImg && (sec.props.heroImage || sec.props.image)) {
          heroImg.src = sec.props.heroImage || sec.props.image;
        }
        if (Array.isArray(sec.props.cards)) {
          const domCards = sectionEl.querySelectorAll("article, [data-nw-id], .lb-np-card, .lb-quad-card");
          sec.props.cards.forEach((c, idx) => {
            const cardEl = domCards[idx];
            if (!cardEl) return;
            const cTitle = cardEl.querySelector("h3, p.font-display");
            const cDesc = cardEl.querySelector("p:not(.font-display)");
            const cImg = cardEl.querySelector("img");
            if (cTitle) cTitle.textContent = c.title;
            if (cDesc && typeof c.description === "string") cDesc.textContent = c.description;
            if (cImg && c.image) cImg.src = c.image;
          });
        }
        if (Array.isArray(sec.props.slides)) {
          const stage = sectionEl.querySelector("[data-carousel-slides]");
          if (stage) {
            stage.setAttribute("data-carousel-slides", JSON.stringify(sec.props.slides));
            const first = sec.props.slides[0];
            if (first) {
              const img = stage.querySelector("[data-carousel-img]");
              const tag = stage.querySelector("[data-carousel-tag]");
              const title = stage.querySelector("[data-carousel-title]");
              const desc = stage.querySelector("[data-carousel-desc]");
              if (img) img.src = first.image;
              if (tag) tag.textContent = first.tag;
              if (title) title.textContent = first.title;
              if (desc) desc.textContent = first.description;
            }
          }
        }
      }
    });
    if (window.lbInitAnimations) window.lbInitAnimations();
  }

  function openAdminDrawer() {
    let drawer = document.getElementById("lb-admin-drawer");
    if (drawer) { drawer.remove(); return; }
    drawer = document.createElement("div");
    drawer.id = "lb-admin-drawer";
    drawer.className = "fixed inset-y-0 right-0 z-[9999] w-96 max-w-full overflow-y-auto border-l border-slate-800 bg-slate-950 p-5 text-slate-100 shadow-2xl font-sans";
    document.body.appendChild(drawer);
    renderDrawer(drawer);
  }

  function renderDrawer(drawer) {
    if (!unlocked) {
      drawer.innerHTML = '<div class="space-y-4"><div class="flex items-center justify-between"><h2 class="text-base font-bold">Site Backend Login</h2><button id="lb-close-adm" class="text-xs text-slate-400 hover:text-white">Close</button></div><p class="text-xs text-slate-400">Enter your admin passcode to edit sections, text, images, and cards.</p><input id="lb-pass-input" type="password" placeholder="Passcode" class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" /><button id="lb-login-btn" class="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500">Unlock Backend</button><p id="lb-login-err" class="text-xs text-rose-400 hidden">Invalid passcode.</p></div>';
      drawer.querySelector("#lb-close-adm").onclick = () => drawer.remove();
      drawer.querySelector("#lb-login-btn").onclick = async () => {
        const val = drawer.querySelector("#lb-pass-input").value;
        if ((await sha256(val)) === state.passcodeHash) {
          unlocked = true;
          renderDrawer(drawer);
        } else {
          drawer.querySelector("#lb-login-err").classList.remove("hidden");
        }
      };
      return;
    }

    const sec = (state.sections || []).find((s) => s.id === selectedSecId) || state.sections?.[0];
    let html = '<div class="space-y-4"><div class="flex items-center justify-between border-b border-slate-800 pb-3"><h2 class="text-sm font-bold text-white">Section Backend CMS</h2><div class="flex gap-2"><button id="lb-export-json" class="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">Download JSON</button><button id="lb-close-adm" class="rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-300">Close</button></div></div>';
    html += '<div><label class="block text-xs text-slate-400 mb-1">Select Section to Edit</label><select id="lb-sec-select" class="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white">';
    (state.sections || []).forEach((s, i) => {
      html += '<option value="' + s.id + '"' + (s.id === sec?.id ? " selected" : "") + '>' + (i + 1) + ". " + s.type + '</option>';
    });
    html += '</select></div>';

    if (sec && sec.props) {
      Object.entries(sec.props).forEach(([k, v]) => {
        if (typeof v !== "string") return;
        const isImg = k.toLowerCase().includes("image");
        html += '<div class="space-y-1"><label class="block text-xs text-slate-400">' + k + '</label>';
        html += '<input data-prop-key="' + k + '" type="text" value="' + v.replace(/"/g, "&quot;") + '" class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white" />';
        if (isImg) {
          html += '<input data-file-key="' + k + '" type="file" accept="image/*" class="block w-full text-[11px] text-slate-400 mt-1" />';
        }
        html += '</div>';
      });

      const listKey = Array.isArray(sec.props.cards) ? "cards" : Array.isArray(sec.props.slides) ? "slides" : Array.isArray(sec.props.items) ? "items" : null;
      if (listKey) {
        html += '<div class="border-t border-slate-800 pt-3 space-y-2"><div class="flex items-center justify-between"><span class="text-xs font-bold uppercase text-slate-300">' + listKey + '</span><button id="lb-add-item" class="rounded bg-indigo-600 px-2 py-1 text-[11px] font-semibold text-white">+ Add Item</button></div>';
        sec.props[listKey].forEach((item, idx) => {
          html += '<div class="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 space-y-1.5"><div class="flex justify-between items-center"><span class="text-[11px] font-semibold text-slate-400">#' + (idx + 1) + '</span><button data-del-idx="' + idx + '" class="text-[11px] text-rose-400">Remove</button></div>';
          html += '<input data-item-idx="' + idx + '" data-item-field="title" value="' + (item.title || "").replace(/"/g, "&quot;") + '" class="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white" />';
          if ("description" in item || "detail" in item) {
            const dField = "detail" in item ? "detail" : "description";
            html += '<textarea data-item-idx="' + idx + '" data-item-field="' + dField + '" rows="2" class="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200">' + (item[dField] || "") + '</textarea>';
          }
          if ("image" in item) {
            html += '<input data-item-file="' + idx + '" type="file" accept="image/*" class="block w-full text-[11px] text-slate-400" />';
          }
          html += '</div>';
        });
        html += '</div>';
      }
    }
    html += '</div>';
    drawer.innerHTML = html;

    drawer.querySelector("#lb-close-adm").onclick = () => drawer.remove();
    drawer.querySelector("#lb-export-json").onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "site-config.json";
      a.click();
    };
    drawer.querySelector("#lb-sec-select").onchange = (e) => { selectedSecId = e.target.value; renderDrawer(drawer); };

    drawer.querySelectorAll("[data-prop-key]").forEach((inp) => {
      inp.oninput = (e) => {
        sec.props[e.target.getAttribute("data-prop-key")] = e.target.value;
        persistState();
      };
    });
    drawer.querySelectorAll("[data-file-key]").forEach((inp) => {
      inp.onchange = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { sec.props[e.target.getAttribute("data-file-key")] = r.result; persistState(); renderDrawer(drawer); };
        r.readAsDataURL(f);
      };
    });

    const listKey = Array.isArray(sec?.props?.cards) ? "cards" : Array.isArray(sec?.props?.slides) ? "slides" : Array.isArray(sec?.props?.items) ? "items" : null;
    if (listKey) {
      drawer.querySelector("#lb-add-item").onclick = () => {
        const sample = sec.props[listKey][0] || { title: "New Item", description: "Description", image: "" };
        const clone = { ...sample, id: "item_" + Date.now(), title: "New " + (sample.title || "Item") };
        sec.props[listKey].push(clone);
        persistState();
        renderDrawer(drawer);
      };
      drawer.querySelectorAll("[data-del-idx]").forEach((btn) => {
        btn.onclick = () => {
          sec.props[listKey].splice(Number(btn.getAttribute("data-del-idx")), 1);
          persistState();
          renderDrawer(drawer);
        };
      });
      drawer.querySelectorAll("[data-item-idx]").forEach((inp) => {
        inp.oninput = (e) => {
          const i = Number(e.target.getAttribute("data-item-idx"));
          const f = e.target.getAttribute("data-item-field");
          sec.props[listKey][i][f] = e.target.value;
          persistState();
        };
      });
      drawer.querySelectorAll("[data-item-file]").forEach((inp) => {
        inp.onchange = (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const i = Number(e.target.getAttribute("data-item-file"));
          const r = new FileReader();
          r.onload = () => { sec.props[listKey][i].image = r.result; persistState(); renderDrawer(drawer); };
          r.readAsDataURL(f);
        };
      });
    }
  }

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "e") openAdminDrawer();
  });
  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#admin") openAdminDrawer();
  });
  document.addEventListener("DOMContentLoaded", () => {
    applyStateToDOM();
    loadRemoteConfig();
    if (window.location.hash === "#admin") openAdminDrawer();
  });
})();`;

  zip.file("index.html", indexHtml);
  zip.file("animations.js", animationsJs);
  zip.file("cms-backend.js", cmsBackendJs);
  zip.file("site-config.json", JSON.stringify(initialPayload, null, 2));

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(siteTitle || "lazybuilder-site").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}




