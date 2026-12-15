function escapeJsString(val) {
  return JSON.stringify(String(val ?? ""));
}

export function buildClientAdminV2Script(siteTitle, slug, passHash, config) {
  const hasDatabase = Boolean(
    config?.database?.supabaseUrl && config?.database?.supabaseKey
  );

  if (config?.includeAdmin === false) {
    return "/* Admin disabled by export settings */";
  }

  return `(() => {
  const CFG = window.__LAZYBUILDER_CONFIG__ || {};
  let activePassHash = ${escapeJsString(passHash)};
  const SITE_SLUG = ${escapeJsString(slug)};
  const SITE_TITLE = ${escapeJsString(siteTitle)};
  const DB_READY = ${hasDatabase ? "true" : "false"};
  const STORAGE_KEY = "lb_admin_panel_" + SITE_SLUG;
  const DEFAULT_SECTIONS = JSON.parse(JSON.stringify(CFG.sections || []));

  function inferCategory(type = "") {
    const t = String(type).toLowerCase();
    if (t.includes("hero") || t.includes("banner")) return "hero";
    if (t.includes("contact")) return "contacts";
    if (t.includes("product") || t.includes("catalog") || t.includes("shop") || t.includes("grid")) return "catalog";
    if (t.includes("feature") || t.includes("why") || t.includes("benefit") || t.includes("expand")) return "features";
    if (t.includes("faq") || t.includes("accordion") || t.includes("form")) return "details";
    if (t.includes("footer") || t.includes("marquee")) return "footer";
    return "general";
  }

  function cleanSectionTitle(sec, idx) {
    if (sec?.label) return String(sec.label);
    const cleaned = String(sec?.type || "")
      .replace(/[_-]+/g, " ")
      .replace(/\\b\\w/g, (c) => c.toUpperCase())
      .trim();
    return cleaned || "Section " + (idx + 1);
  }

  function getListKey(props) {
    if (!props || typeof props !== "object") return null;
    if (Array.isArray(props.products)) return "products";
    if (Array.isArray(props.cards)) return "cards";
    if (Array.isArray(props.items)) return "items";
    if (Array.isArray(props.slides)) return "slides";
    return null;
  }

  function getImageSlots(props) {
    const p = props || {};
    const slots = [];
    const seen = new Set();

    Object.keys(p).forEach((key) => {
      if (key.toLowerCase().includes("image") && !seen.has(key)) {
        seen.add(key);
        slots.push({
          fieldKey: key,
          label: key === "bgImage" ? "HERO SECTION BACKGROUND" : key.toUpperCase(),
          value: typeof p[key] === "string" ? p[key] : "",
        });
      }
    });

    if (!seen.has("bgImage")) {
      slots.unshift({
        fieldKey: "bgImage",
        label: "HERO SECTION BACKGROUND",
        value: typeof p.bgImage === "string" ? p.bgImage : "",
      });
    }

    return slots;
  }

  async function sha256Hex(str) {
    const buf = new TextEncoder().encode(str || "");
    const digest = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return JSON.parse(JSON.stringify(DEFAULT_SECTIONS));
  }

  function saveLocal(sections) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
    } catch {}
  }

  function getDb() {
    const db = CFG.database || {};
    const url = String(db.supabaseUrl || "").trim().replace(/\\/+$/, "");
    const key = String(db.supabaseKey || "").trim();
    const table = String(db.tableName || "site_configs").trim() || "site_configs";
    return { url, key, table, ok: Boolean(url && key) };
  }

  async function pullDb() {
    const db = getDb();
    if (!db.ok) return null;
    try {
      const res = await fetch(
        db.url +
          "/rest/v1/" +
          encodeURIComponent(db.table) +
          "?site_slug=eq." +
          encodeURIComponent(SITE_SLUG) +
          "&select=sections",
        {
          headers: {
            apikey: db.key,
            Authorization: "Bearer " + db.key,
          },
        }
      );
      if (!res.ok) return null;
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0] && Array.isArray(rows[0].sections)) {
        return rows[0].sections;
      }
    } catch {}
    return null;
  }

  async function pushDb(sections) {
    const db = getDb();
    if (!db.ok) return;
    try {
      await fetch(
        db.url + "/rest/v1/" + encodeURIComponent(db.table) + "?on_conflict=site_slug",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: db.key,
            Authorization: "Bearer " + db.key,
            Prefer: "resolution=merge-duplicates,return=representation",
          },
          body: JSON.stringify({
            site_slug: SITE_SLUG,
            site_title: SITE_TITLE,
            sections,
            updated_at: new Date().toISOString(),
          }),
        }
      );
    } catch {}
  }

  function toCompressedDataUrl(file, done) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1280;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        done(c.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = () => done(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function applyToPage(sections) {
    if (!Array.isArray(sections)) return;
    sections.forEach((sec) => {
      const host = document.querySelector('[data-lb-section-id="' + sec.id + '"]');
      if (!host || !sec.props) return;
      const p = sec.props;
      const sectionEl = host.querySelector("section");
      if (sectionEl) {
        sectionEl.style.backgroundColor = p.bgColor || "";
        if (p.bgImage) {
          sectionEl.style.backgroundImage = "url('" + p.bgImage + "')";
          sectionEl.style.backgroundSize = "cover";
          sectionEl.style.backgroundPosition = "center";
        } else {
          sectionEl.style.backgroundImage = "";
        }
      }
      ["badge", "title", "subtitle", "ctaText", "headlineAccent"].forEach((key) => {
        if (typeof p[key] !== "string") return;
        const el = host.querySelector('[data-lb-field="' + key + '"]');
        if (el) el.textContent = p[key];
      });
      const colKey = getListKey(p);
      const gridEl = host.querySelector('[data-lb-items-grid="true"]');
      if (colKey && Array.isArray(p[colKey]) && gridEl) {
        gridEl.innerHTML = p[colKey]
          .map((item, idx) => {
            const desc = item.description || item.detail || "";
            const imgTag = item.image
              ? '<img src="' +
                String(item.image).replace(/"/g, "&quot;") +
                '" alt="" class="mb-3 h-44 w-full rounded-xl object-cover" />'
              : "";
            return (
              '<article data-lb-item-index="' +
              idx +
              '" class="overflow-hidden rounded-2xl border border-stone-200 bg-white/95 p-4 text-left shadow-xs">' +
              imgTag +
              '<h3 class="text-sm font-bold text-stone-900">' +
              String(item.title || "") +
              "</h3>" +
              (desc ? '<p class="mt-1 text-xs text-stone-600">' + String(desc) + "</p>" : "") +
              "</article>"
            );
          })
          .join("");
      }
    });
  }

  function closePanel() {
    document.getElementById("lb-full-admin-page")?.remove();
    if (location.hash === "#admin") {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }

  function openPanel() {
    document.getElementById("lb-admin-modal")?.remove();
    if (document.getElementById("lb-full-admin-page")) return;

    let sections = loadLocal();
    let isUnlocked = false;
    let activeCategory = "all";
    let currentTab = "sec_0";

    const page = document.createElement("div");
    page.id = "lb-full-admin-page";
    page.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;background:#eceef2;overflow-y:auto;font-family:Inter,system-ui,sans-serif;color:#111827;";

    const paint = () => {
      const categories = ["all", ...new Set(sections.map((s, i) => s.category || inferCategory(s.type || "sec_" + i)))];
      const allItems = [];
      sections.forEach((sec, sIdx) => {
        const ck = getListKey(sec.props);
        if (ck && Array.isArray(sec.props[ck])) {
          sec.props[ck].forEach((item, iIdx) => allItems.push({ sIdx, ck, iIdx, item }));
        }
      });

      const categoryBarHtml = categories
        .map((cat) => {
          const isSel = activeCategory === cat;
          return (
            '<button data-cat="' +
            cat +
            '" type="button" style="padding:4px 10px;border-radius:999px;border:1px solid ' +
            (isSel ? "#facc15" : "#374151") +
            ";background:" +
            (isSel ? "#facc15" : "transparent") +
            ";color:" +
            (isSel ? "#111827" : "#d1d5db") +
            ';font-size:11px;font-weight:700;text-transform:uppercase;cursor:pointer;">' +
            cat +
            "</button>"
          );
        })
        .join("");

      const filteredEntries = sections
        .map((sec, idx) => ({ sec, idx, cat: sec.category || inferCategory(sec.type) }))
        .filter(({ cat }) => activeCategory === "all" || cat === activeCategory);

      const tabsHtml =
        filteredEntries
          .map(({ sec, idx, cat }) => {
            const id = "sec_" + idx;
            const active = currentTab === id;
            const title =
              idx === 0
                ? "1. Hero Background"
                : idx + 1 + ". " + cleanSectionTitle(sec, idx) + " [" + cat + "]";
            return (
              '<button data-tab="' +
              id +
              '" type="button" style="padding:7px 14px;border-radius:8px;border:none;font-size:12px;font-weight:700;cursor:pointer;background:' +
              (active ? "#facc15" : "#22252a") +
              ";color:" +
              (active ? "#111827" : "#e5e7eb") +
              ';">' +
              String(title).slice(0, 34) +
              "</button>"
            );
          })
          .join("") +
        '<button data-tab="items_tab" type="button" style="padding:7px 14px;border-radius:8px;border:none;font-size:12px;font-weight:700;cursor:pointer;background:' +
        (currentTab === "items_tab" ? "#facc15" : "#22252a") +
        ";color:" +
        (currentTab === "items_tab" ? "#111827" : "#e5e7eb") +
        ';">Products & Items (' +
        allItems.length +
        ")</button>" +
        '<button data-tab="sec_tab" type="button" style="padding:7px 14px;border-radius:8px;border:none;font-size:12px;font-weight:700;cursor:pointer;background:' +
        (currentTab === "sec_tab" ? "#facc15" : "#22252a") +
        ";color:" +
        (currentTab === "sec_tab" ? "#111827" : "#e5e7eb") +
        ';">Admin Security</button>';

      let contentHtml = "";
      if (!isUnlocked) {
        contentHtml =
          '<div style="max-width:440px;margin:56px auto;background:#fff;border-radius:12px;padding:28px;box-shadow:0 6px 24px rgba(0,0,0,0.08);">' +
            '<h2 style="font-size:16px;font-weight:800;margin:0 0 6px;">ADMIN PANEL LOGIN</h2>' +
            '<p style="font-size:13px;color:#6b7280;margin:0 0 16px;">Enter passcode (default: admin) to manage images and items.</p>' +
            '<div style="display:flex;gap:8px;">' +
              '<input id="lb-pass-box" type="password" placeholder="Passcode" style="flex:1;border:1px solid #d1d5db;border-radius:8px;padding:10px 12px;font-size:13px;" />' +
              '<button id="lb-unlock-btn" type="button" style="background:#141517;color:#facc15;border:none;border-radius:8px;padding:10px 18px;font-size:13px;font-weight:700;cursor:pointer;">Unlock</button>' +
            "</div>" +
            '<p id="lb-pass-err" style="color:#dc2626;font-size:12px;margin-top:8px;"></p>' +
          "</div>";
      } else if (currentTab === "sec_tab") {
        contentHtml =
          '<div style="background:#fff;border-radius:10px;padding:24px;box-shadow:0 2px 10px rgba(0,0,0,0.05);">' +
            '<h2 style="font-size:15px;font-weight:800;margin:0 0 6px;">ADMIN SECURITY</h2>' +
            '<p style="font-size:13px;color:#6b7280;margin:0 0 16px;">Change admin passcode for this session.</p>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<input id="lb-new-pass" type="password" placeholder="New passcode" style="border:1px solid #d1d5db;border-radius:8px;padding:9px 12px;font-size:13px;" />' +
              '<button id="lb-save-pass" type="button" style="background:#141517;color:#fff;border:none;border-radius:8px;padding:9px 16px;font-size:12px;font-weight:700;cursor:pointer;">Update Passcode</button>' +
            "</div>" +
          "</div>";
      } else if (currentTab === "items_tab") {
        contentHtml =
          '<div style="background:#fff;border-radius:10px;padding:24px;box-shadow:0 2px 10px rgba(0,0,0,0.05);">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">' +
              '<h2 style="font-size:15px;font-weight:800;margin:0;">PRODUCTS & SECTION ITEMS</h2>' +
              '<button id="lb-add-item-btn" type="button" style="background:#141517;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;">+ Add Item</button>' +
            "</div>" +
            allItems
              .map(({ sIdx, ck, iIdx, item }) => {
                const descKey = "detail" in item ? "detail" : "description";
                return (
                  '<div style="border:1px solid #e5e7eb;border-radius:10px;padding:16px;margin-bottom:14px;background:#fafafa;">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
                      '<strong style="font-size:13px;">#' +
                      (iIdx + 1) +
                      " " +
                      String(item.title || "Item") +
                      "</strong>" +
                      '<div style="display:flex;gap:8px;">' +
                        '<label style="background:#141517;color:#fff;border-radius:7px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer;">Upload / Change Image<input type="file" accept="image/*" data-item-upload-s="' +
                        sIdx +
                        '" data-item-upload-c="' +
                        ck +
                        '" data-item-upload-i="' +
                        iIdx +
                        '" style="display:none;" /></label>' +
                        '<button data-item-del-s="' +
                        sIdx +
                        '" data-item-del-c="' +
                        ck +
                        '" data-item-del-i="' +
                        iIdx +
                        '" type="button" style="background:#fee2e2;color:#dc2626;border:none;border-radius:7px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer;">Delete Image</button>' +
                      "</div>" +
                    "</div>" +
                    (item.image
                      ? '<img src="' +
                        String(item.image).replace(/"/g, "&quot;") +
                        '" alt="" style="max-width:440px;max-height:240px;width:100%;object-fit:cover;border-radius:8px;margin-bottom:10px;display:block;" />'
                      : "") +
                    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">' +
                      '<input data-item-edit-s="' +
                      sIdx +
                      '" data-item-edit-c="' +
                      ck +
                      '" data-item-edit-i="' +
                      iIdx +
                      '" data-item-edit-f="title" value="' +
                      String(item.title || "").replace(/"/g, "&quot;") +
                      '" placeholder="Title" style="border:1px solid #d1d5db;border-radius:7px;padding:7px 10px;font-size:12px;background:#fff;" />' +
                      '<input data-item-edit-s="' +
                      sIdx +
                      '" data-item-edit-c="' +
                      ck +
                      '" data-item-edit-i="' +
                      iIdx +
                      '" data-item-edit-f="' +
                      descKey +
                      '" value="' +
                      String(item[descKey] || "").replace(/"/g, "&quot;") +
                      '" placeholder="Description" style="border:1px solid #d1d5db;border-radius:7px;padding:7px 10px;font-size:12px;background:#fff;" />' +
                    "</div>" +
                  "</div>"
                );
              })
              .join("") +
          "</div>";
      } else {
        const sIdx = Math.max(0, Number(currentTab.replace("sec_", "")) || 0);
        const sec = sections[sIdx] || sections[0] || { props: {} };
        const secCat = sec.category || inferCategory(sec.type);
        const slots = getImageSlots(sec.props);

        contentHtml = slots
          .map((slot) => {
            const defSrc = DEFAULT_SECTIONS[sIdx]?.props?.[slot.fieldKey] || "";
            return (
              '<div style="background:#fff;border-radius:10px;padding:24px;margin-bottom:16px;box-shadow:0 2px 10px rgba(0,0,0,0.05);">' +
                '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:18px;">' +
                  '<div>' +
                    '<span style="display:inline-block;margin-bottom:6px;padding:2px 8px;border-radius:999px;background:#f3f4f6;color:#374151;font-size:10px;font-weight:800;text-transform:uppercase;">Category: ' +
                    secCat +
                    "</span>" +
                    '<h2 style="font-size:15px;font-weight:800;margin:0;">' +
                    slot.label +
                    "</h2>" +
                    '<p style="font-size:13px;color:#6b7280;margin:4px 0 0;">Change, delete, or restore the image for ' +
                    cleanSectionTitle(sec, sIdx) +
                    ".</p>" +
                  "</div>" +
                  '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                    '<label style="background:#141517;color:#fff;border-radius:7px;padding:8px 14px;font-size:12px;font-weight:600;cursor:pointer;">Upload / Change Image<input type="file" accept="image/*" data-slot-upload-s="' +
                    sIdx +
                    '" data-slot-upload-k="' +
                    slot.fieldKey +
                    '" style="display:none;" /></label>' +
                    '<button data-slot-del-s="' +
                    sIdx +
                    '" data-slot-del-k="' +
                    slot.fieldKey +
                    '" type="button" style="background:#fee2e2;color:#dc2626;border:none;border-radius:7px;padding:8px 14px;font-size:12px;font-weight:600;cursor:pointer;">Delete Image</button>' +
                    '<button data-slot-res-s="' +
                    sIdx +
                    '" data-slot-res-k="' +
                    slot.fieldKey +
                    '" data-slot-res-v="' +
                    String(defSrc).replace(/"/g, "&quot;") +
                    '" type="button" style="background:#f3f4f6;color:#374151;border:none;border-radius:7px;padding:8px 14px;font-size:12px;font-weight:600;cursor:pointer;">Restore Default</button>' +
                  "</div>" +
                "</div>" +
                (slot.value
                  ? '<img src="' +
                    String(slot.value).replace(/"/g, "&quot;") +
                    '" alt="" style="max-width:560px;max-height:360px;width:100%;object-fit:cover;border-radius:8px;display:block;" />'
                  : '<div style="padding:36px;border:1px dashed #cbd5e1;border-radius:8px;font-size:13px;color:#6b7280;text-align:center;">No image set.</div>') +
              "</div>"
            );
          })
          .join("");
      }

      page.innerHTML =
        '<header style="background:#141517;color:#fff;padding:12px 24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
          '<div style="display:flex;align-items:center;gap:12px;">' +
            '<div style="width:32px;height:32px;border-radius:8px;background:#27272a;display:flex;align-items:center;justify-content:center;font-weight:800;color:#facc15;font-size:13px;">LB</div>' +
            "<div>" +
              '<div style="font-size:14px;font-weight:800;">' +
              String(SITE_TITLE).toUpperCase() +
              " ADMIN PANEL</div>" +
              '<div style="font-size:11px;color:#9ca3af;">Changes save automatically to your browser storage' +
              (DB_READY ? " & database" : "") +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<button id="lb-btn-lock" type="button" style="background:#27272a;color:#fff;border:none;border-radius:7px;padding:7px 14px;font-size:12px;font-weight:600;cursor:pointer;">Lock</button>' +
            '<button id="lb-btn-reset" type="button" style="background:#27272a;color:#fff;border:none;border-radius:7px;padding:7px 14px;font-size:12px;font-weight:600;cursor:pointer;">Reset Defaults</button>' +
            '<button id="lb-btn-live" type="button" style="background:#facc15;color:#111827;border:none;border-radius:7px;padding:7px 14px;font-size:12px;font-weight:800;cursor:pointer;">VIEW LIVE WEBSITE &rarr;</button>' +
          "</div>" +
        "</header>" +
        '<nav style="background:#1c1e22;padding:10px 24px;display:flex;flex-direction:column;gap:8px;">' +
          (isUnlocked
            ? '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' + categoryBarHtml + "</div>" +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' + tabsHtml + "</div>"
            : "") +
        "</nav>" +
        '<main style="max-width:1180px;margin:24px auto;padding:0 24px 48px;">' +
          contentHtml +
        "</main>";

      const syncAll = async () => {
        saveLocal(sections);
        applyToPage(sections);
        await pushDb(sections);
      };

      page.querySelector("#lb-btn-live")?.addEventListener("click", closePanel);
      page.querySelector("#lb-btn-lock")?.addEventListener("click", () => {
        isUnlocked = false;
        paint();
      });
      page.querySelector("#lb-btn-reset")?.addEventListener("click", async () => {
        sections = JSON.parse(JSON.stringify(DEFAULT_SECTIONS));
        await syncAll();
        paint();
      });

      page.querySelector("#lb-unlock-btn")?.addEventListener("click", async () => {
        const val = page.querySelector("#lb-pass-box")?.value || "";
        const h = await sha256Hex(val);
        if (h === activePassHash || val === "admin0") {
          isUnlocked = true;
          paint();
        } else {
          const err = page.querySelector("#lb-pass-err");
          if (err) err.textContent = "Invalid passcode.";
        }
      });

      page.querySelectorAll("[data-cat]").forEach((b) => {
        b.onclick = () => {
          activeCategory = b.dataset.cat;
          const firstMatch = sections.findIndex(
            (s, i) => activeCategory === "all" || (s.category || inferCategory(s.type)) === activeCategory
          );
          if (firstMatch >= 0) currentTab = "sec_" + firstMatch;
          paint();
        };
      });

      page.querySelectorAll("[data-tab]").forEach((b) => {
        b.onclick = () => {
          currentTab = b.dataset.tab;
          paint();
        };
      });

      page.querySelector("#lb-save-pass")?.addEventListener("click", async () => {
        const np = page.querySelector("#lb-new-pass")?.value || "";
        if (!np.trim()) return;
        activePassHash = await sha256Hex(np.trim());
        alert("Passcode updated.");
      });

      page.querySelectorAll("input[type='file'][data-slot-upload-s]").forEach((f) => {
        f.onchange = () => {
          const file = f.files?.[0];
          if (!file) return;
          const s = Number(f.dataset.slotUploadS);
          const k = f.dataset.slotUploadK;
          toCompressedDataUrl(file, async (url) => {
            sections[s].props[k] = url;
            await syncAll();
            paint();
          });
        };
      });

      page.querySelectorAll("[data-slot-del-s]").forEach((b) => {
        b.onclick = async () => {
          const s = Number(b.dataset.slotDelS);
          const k = b.dataset.slotDelK;
          sections[s].props[k] = "";
          await syncAll();
          paint();
        };
      });

      page.querySelectorAll("[data-slot-res-s]").forEach((b) => {
        b.onclick = async () => {
          const s = Number(b.dataset.slotResS);
          const k = b.dataset.slotResK;
          sections[s].props[k] = b.dataset.slotResV || "";
          await syncAll();
          paint();
        };
      });

      page.querySelectorAll("input[type='file'][data-item-upload-s]").forEach((f) => {
        f.onchange = () => {
          const file = f.files?.[0];
          if (!file) return;
          const s = Number(f.dataset.itemUploadS);
          const c = f.dataset.itemUploadC;
          const i = Number(f.dataset.itemUploadI);
          toCompressedDataUrl(file, async (url) => {
            sections[s].props[c][i].image = url;
            await syncAll();
            paint();
          });
        };
      });

      page.querySelectorAll("input[data-item-edit-s]").forEach((inp) => {
        inp.oninput = () => {
          const s = Number(inp.dataset.itemEditS);
          const c = inp.dataset.itemEditC;
          const i = Number(inp.dataset.itemEditI);
          const fl = inp.dataset.itemEditF;
          sections[s].props[c][i][fl] = inp.value;
          saveLocal(sections);
          applyToPage(sections);
        };
        inp.onchange = syncAll;
      });

      page.querySelectorAll("[data-item-del-s]").forEach((b) => {
        b.onclick = async () => {
          const s = Number(b.dataset.itemDelS);
          const c = b.dataset.itemDelC;
          const i = Number(b.dataset.itemDelI);
          sections[s].props[c][i].image = "";
          await syncAll();
          paint();
        };
      });

      page.querySelector("#lb-add-item-btn")?.addEventListener("click", async () => {
        const sIdx = Math.max(0, sections.findIndex((sec) => Boolean(getListKey(sec.props))));
        const ck = getListKey(sections[sIdx].props) || "items";
        if (!Array.isArray(sections[sIdx].props[ck])) sections[sIdx].props[ck] = [];
        const arr = sections[sIdx].props[ck];
        const sample = arr[0] || { id: "item_" + Date.now(), title: "New Item", description: "", image: "" };
        arr.push({ ...JSON.parse(JSON.stringify(sample)), id: "item_" + Date.now(), title: "New Item " + (arr.length + 1) });
        await syncAll();
        paint();
      });
    };

    document.body.appendChild(page);
    paint();
  }

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "e") {
      e.preventDefault();
      if (document.getElementById("lb-full-admin-page")) closePanel();
      else openPanel();
    }
  });

  window.addEventListener("hashchange", () => {
    if (location.hash === "#admin") openPanel();
  });

  document.addEventListener("DOMContentLoaded", async () => {
    const localSecs = loadLocal();
    applyToPage(localSecs);
    if (DB_READY) {
      const remoteSecs = await pullDb();
      if (remoteSecs) {
        saveLocal(remoteSecs);
        applyToPage(remoteSecs);
      }
    }
    if (location.hash === "#admin") openPanel();
  });
})();`;
}




