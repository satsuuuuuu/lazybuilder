import { ArrowRight, ArrowUpRight, Star } from "lucide-react";

const FALLBACK_PORTRAIT =
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'1200'%20height%3D'900'%20viewBox%3D'0%200%201200%20900'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'bg'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23efe3d8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23d8b8a2'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'1200'%20height%3D'900'%20fill%3D'url(%23bg)'%2F%3E%3C%2Fsvg%3E";

const FALLBACK_STUDIO =
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'900'%20height%3D'900'%20viewBox%3D'0%200%20900%20900'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'st'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%232a2623'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23141210'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'900'%20height%3D'900'%20fill%3D'url(%23st)'%2F%3E%3C%2Fsvg%3E";

const FALLBACK_CLINIC =
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'1200'%20height%3D'900'%20viewBox%3D'0%200%201200%20900'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'cl'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23a66852'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%237c4736'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'1200'%20height%3D'900'%20fill%3D'url(%23cl)'%2F%3E%3C%2Fsvg%3E";

function normalizeHeroHref(href) {
  const raw = typeof href === "string" ? href.trim() : "";
  if (!raw) return "#contact";
  if (
    raw.startsWith("#") ||
    raw.startsWith("http://") ||
    raw.startsWith("https://") ||
    raw.startsWith("mailto:") ||
    raw.startsWith("tel:") ||
    raw.startsWith("/")
  ) {
    return raw;
  }
  return `#${raw}`;
}

function scrollToHeroTarget(e, href) {
  const clean = typeof href === "string" ? href.trim() : "";
  if (!clean.startsWith("#")) return;
  const id = clean.replace(/^#/, "");
  if (!id) return;
  if (id === "top") {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el =
    document.getElementById(id) ||
    document.querySelector(`[data-section-anchor="${id}"]`) ||
    document.querySelector(`[data-lb-section-id="${id}"]`);
  if (el) {
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

const DEFAULT_HERO_NAV = [
  { id: "hnav_1", label: "Treatments", href: "#treatments" },
  { id: "hnav_2", label: "Results", href: "#results" },
  { id: "hnav_3", label: "Studio", href: "#studio" },
  { id: "hnav_4", label: "Journal", href: "#journal" },
  { id: "hnav_5", label: "Contact", href: "#contact" },
];

export function HeroEditorialBeauty(props = {}) {
  const p = {
    promoText: "Get 20% off your first beauty appointment.",
    promoLinkText: "Book today!",
    promoLinkHref: "#contact",
    brandName: "Lunessa",
    logoImage: "",
    inHeroNav: true,
    navItems: DEFAULT_HERO_NAV,
    bookNowText: "Book now",
    bookNowHref: "#contact",
    headlineBefore: "Reveal your",
    headlineItalic: "beauty",
    headlineAfter: "with expert care",
    ctaText: "Join membership",
    ctaHref: "#membership",
    subcopy: "Personalized hair, skin and beauty care in a studio designed around you, day or night.",
    watermarkText: "Lunessa",
    heroImage: "",
    accentColor: "#9a4b2b",
    bgColor: "#f3ebe2",
    ...props,
  };

  const imgSrc = p.heroImage || FALLBACK_PORTRAIT;
  const navLinks = Array.isArray(p.navItems) && p.navItems.length > 0 ? p.navItems : DEFAULT_HERO_NAV;
  const hasLogo = typeof p.logoImage === "string" && p.logoImage.trim().length > 0;
  const hasBrand = typeof p.brandName === "string" && p.brandName.trim().length > 0;

  return (
    <section
      data-lb-hero-section="true"
      style={{ backgroundColor: p.bgColor || "#f3ebe2" }}
      className="@container relative overflow-hidden text-neutral-950"
    >
      {p.promoText ? (
        <div
          style={{ backgroundColor: p.accentColor || "#9a4b2b" }}
          className="px-4 py-2 text-center text-[11px] font-medium text-white"
        >
          <span>{p.promoText} </span>
          {p.promoLinkText ? (
            <a href={p.promoLinkHref || "#contact"} className="underline underline-offset-2">
              {p.promoLinkText}
            </a>
          ) : null}
        </div>
      ) : null}

      <div className="relative min-h-[540px] @lg:min-h-[640px]">
        <img
          src={imgSrc}
          alt={p.brandName}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(243,235,226,0.28) 0%, rgba(243,235,226,0.52) 55%, rgba(243,235,226,0.92) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-6xl flex-col justify-between px-5 pt-5 pb-4 @md:px-10 @lg:min-h-[640px] @lg:px-12">
          <div className="flex items-center justify-between gap-4">
            <a
              href="#hero"
              className="flex items-center gap-2 text-base font-semibold text-white drop-shadow-xs @lg:text-lg"
            >
              {hasLogo ? (
                <img
                  src={p.logoImage}
                  alt={hasBrand ? p.brandName : "Brand logo"}
                  className="h-7 w-auto max-w-[120px] rounded object-contain"
                />
              ) : (
                <span>✿</span>
              )}
              {hasBrand ? <span>{p.brandName}</span> : null}
            </a>

            {p.inHeroNav !== false && (
              <nav
                aria-label="Hero navigation"
                className="hidden items-center gap-6 rounded-full bg-black/20 px-5 py-1.5 backdrop-blur-xs @md:flex"
              >
                {navLinks.map((item, i) => {
                  const targetHref = normalizeHeroHref(item.href);
                  return (
                    <a
                      key={item.id || i}
                      href={targetHref}
                      onClick={(e) => scrollToHeroTarget(e, targetHref)}
                      className="text-xs font-medium text-white/95 transition hover:text-white hover:underline hover:underline-offset-4"
                    >
                      {item.label || `Link ${i + 1}`}
                    </a>
                  );
                })}
              </nav>
            )}

            <div className="flex items-center gap-2">
              <a
                href={p.bookNowHref || "#contact"}
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-neutral-900 shadow-xs transition hover:bg-neutral-100"
              >
                {p.bookNowText}
              </a>
              <span
                aria-hidden="true"
                className="inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-xs font-bold text-neutral-900"
              >
                ☰
              </span>
            </div>
          </div>

          <div className="my-8 max-w-md text-left @lg:my-0 @lg:max-w-lg">
            <h1 className="font-serif text-4xl font-normal leading-[1.06] tracking-tight text-neutral-950 @sm:text-5xl @lg:text-6xl">
              {p.headlineBefore}{" "}
              <span style={{ color: p.accentColor || "#9a4b2b" }} className="italic">
                {p.headlineItalic}
              </span>
              <span className="mt-1 block">{p.headlineAfter}</span>
            </h1>

            <a
              href={p.ctaHref || "#contact"}
              className="mt-6 inline-flex items-center gap-4 rounded-full bg-white py-1.5 pr-1.5 pl-5 text-xs font-semibold text-neutral-900 shadow-sm transition hover:bg-neutral-50"
            >
              <span>{p.ctaText}</span>
              <span
                style={{ backgroundColor: p.accentColor || "#9a4b2b" }}
                className="inline-flex size-7 items-center justify-center rounded-full text-white"
              >
                <ArrowRight className="size-3.5" />
              </span>
            </a>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 pt-4 @lg:flex-row @lg:items-end">
            <div
              style={{ color: p.accentColor || "#9a4b2b" }}
              className="font-serif text-6xl font-normal leading-none tracking-tight select-none @sm:text-7xl @lg:text-[7.5rem]"
            >
              {p.watermarkText}
            </div>

            <p className="max-w-xs text-left text-xs leading-relaxed font-medium text-neutral-800 @lg:text-right">
              {p.subcopy}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HeroSplitBento(props = {}) {
  const p = {
    brandName: "BARISTAN",
    brandSub: "BARBER SHOP",
    logoImage: "",
    inHeroNav: true,
    navItems: DEFAULT_HERO_NAV,
    ratingText: "Rated 4.9/5 by 3,200+ clients",
    headlineLine1: "SHARP CUTS",
    headlineLine2: "FOR EVERY",
    headlineLine3: "GENTLEMAN.",
    description:
      "Classic barbering with a modern edge — precision fades, hot-towel shaves and beard sculpting by master barbers who know your style.",
    primaryCtaText: "Book Appointment",
    primaryCtaHref: "#contact",
    secondaryCtaText: "View Services",
    secondaryCtaHref: "#services",
    hoursBadgeText: "Open today · 9AM – 9PM",
    stampText: "BOOK",
    stickyNav: true,
    studioImage: "",
    accentColor: "#c81e2b",
    bgColor: "#f6f0e6",
    cardLeftTitle: "SKIN FADE",
    cardLeftPrice: "from $30",
    cardLeftImage: "",
    cardRightTitle: "BEARD SCULPT",
    cardRightPrice: "from $18",
    cardRightImage: "",
    ...props,
  };

  const studioSrc = p.studioImage || FALLBACK_STUDIO;
  const leftCardSrc = p.cardLeftImage || FALLBACK_STUDIO;
  const rightCardSrc = p.cardRightImage || FALLBACK_STUDIO;

  return (
    <section
      data-lb-hero-section="true"
      style={{ backgroundColor: p.bgColor || "#f6f0e6" }}
      className="@container"
    >
      <div
        className={`${p.stickyNav !== false ? "sticky top-0 z-40" : "relative"} w-full bg-[#141210] text-white`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 @lg:px-8">
        <div className="flex items-center gap-2.5 text-left">
          {p.logoImage ? (
            <img
              src={p.logoImage}
              alt={p.brandName || "Brand logo"}
              className="h-8 w-auto max-w-[110px] rounded object-contain"
            />
          ) : (
            <span className="inline-flex size-8 items-center justify-center rounded-full border border-white/25 text-xs font-bold">
              ✂
            </span>
          )}
          <div className="leading-none">
            <div className="text-xs font-extrabold tracking-wider uppercase">{p.brandName}</div>
            <div className="mt-0.5 text-[9px] tracking-[0.2em] text-white/60 uppercase">
              {p.brandSub}
            </div>
          </div>
        </div>

        {p.inHeroNav !== false && (
          <nav
            aria-label="Split hero navigation"
            className="hidden items-center gap-5 text-[11px] font-semibold tracking-wider text-white/80 uppercase @lg:flex"
          >
            {(Array.isArray(p.navItems) && p.navItems.length > 0 ? p.navItems : DEFAULT_HERO_NAV).map(
              (item, i) => {
                const targetHref = normalizeHeroHref(item.href);
                return (
                  <a
                    key={item.id || i}
                    href={targetHref}
                    onClick={(e) => scrollToHeroTarget(e, targetHref)}
                    className="transition hover:text-white"
                  >
                    {item.label || `Link ${i + 1}`}
                  </a>
                );
              }
            )}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <a
            href={p.primaryCtaHref || "#contact"}
            style={{ backgroundColor: p.accentColor || "#c81e2b" }}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white"
          >
            <span>{p.primaryCtaText}</span>
            <ArrowRight className="size-3.5" />
          </a>
          <span
            aria-hidden="true"
            className="inline-flex size-8 items-center justify-center rounded-full border border-white/20 text-xs @lg:hidden"
          >
            ☰
          </span>
        </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl py-4">
        <div className="grid grid-cols-1 gap-3 rounded-3xl border-2 border-[#141210] bg-[#141210] p-3 @lg:grid-cols-12 @lg:gap-4 @lg:p-4">
          <div className="flex min-w-0 flex-col gap-3 @lg:col-span-6">
            <div className="rounded-2xl bg-[#f6f0e6] p-6 text-left @md:p-8">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                <Star className="size-3.5 fill-amber-500 text-amber-500" />
                <span>{p.ratingText}</span>
              </div>

              <h1 className="mt-4 text-4xl font-black leading-[0.96] tracking-tight text-[#141210] uppercase @sm:text-5xl @lg:text-6xl">
                <span className="block">{p.headlineLine1}</span>
                <span className="block">{p.headlineLine2}</span>
                <span className="inline-flex items-baseline">
                  <span>{p.headlineLine3}</span>
                  <span
                    style={{ backgroundColor: p.accentColor || "#c81e2b" }}
                    className="ml-1 inline-block size-2.5"
                  />
                </span>
              </h1>

              <p className="mt-4 max-w-md text-xs leading-relaxed text-neutral-600 @lg:text-sm">
                {p.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={p.primaryCtaHref || "#contact"}
                  style={{ backgroundColor: p.accentColor || "#c81e2b" }}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white"
                >
                  <span>{p.primaryCtaText}</span>
                  <ArrowRight className="size-3.5" />
                </a>
                <a
                  href={p.secondaryCtaHref || "#services"}
                  className="rounded-full border border-[#141210] bg-transparent px-5 py-2.5 text-xs font-bold text-[#141210]"
                >
                  {p.secondaryCtaText}
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="relative h-36 overflow-hidden rounded-2xl bg-neutral-900 @lg:h-40">
                <img
                  data-lb-slot="cardLeftImage"
                  src={leftCardSrc}
                  alt={p.cardLeftTitle}
                  className="h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 text-white">
                  <span className="text-xs font-black tracking-wide uppercase">
                    {p.cardLeftTitle}
                  </span>
                  <span className="text-[10px] text-white/75">{p.cardLeftPrice}</span>
                </div>
              </div>

              <div className="relative h-36 overflow-hidden rounded-2xl bg-neutral-900 @lg:h-40">
                <img
                  data-lb-slot="cardRightImage"
                  src={rightCardSrc}
                  alt={p.cardRightTitle}
                  className="h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 text-white">
                  <span className="text-xs font-black tracking-wide uppercase">
                    {p.cardRightTitle}
                  </span>
                  <span className="text-[10px] text-white/75">{p.cardRightPrice}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative min-h-[320px] min-w-0 overflow-hidden rounded-2xl bg-neutral-900 @lg:col-span-6 @lg:min-h-[460px]">
            <img
              data-lb-slot="studioImage"
              src={studioSrc}
              alt={p.brandName}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute top-4 right-4 rounded-full bg-white/95 px-3.5 py-1 text-[11px] font-semibold text-neutral-900 shadow-xs">
              {p.hoursBadgeText}
            </div>
            <div className="absolute right-4 bottom-4 flex size-16 items-center justify-center rounded-full border border-white/40 bg-black/55 text-[10px] font-extrabold tracking-widest text-amber-200 uppercase backdrop-blur-xs">
              {p.stampText}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HeroClinicGlass(props = {}) {
  const p = {
    brandName: "Nacre",
    inHeroNav: true,
    navItems: DEFAULT_HERO_NAV,
    primaryCtaText: "Book a visit",
    primaryCtaHref: "#contact",
    headlineBefore: "Skin, restored",
    headlineAfter: "light.",
    pillImage: "",
    description:
      "Medical grade laser treatments for hair removal, pigmentation, scars and skin renewal, delivered by clinicians who take their time.",
    consultationText: "Book a consultation",
    consultationHref: "#contact",
    treatmentsText: "View treatments",
    treatmentsHref: "#treatments",
    techLabel: "TECHNOLOGY",
    techTags: "Pico, Diode, Nd:YAG, Fractional",
    sessionBadge: "NEXT SESSION",
    sessionStatus: "● Confirmed",
    sessionTitle: "Pico facial",
    sessionMeta: "Thursday, 10:30 with Dr. Amelia Hart",
    sessionProgressText: "Session 3 of 4",
    statNumber: "12K+",
    statLabel: "Treatments delivered with a 97% rebook rate",
    reviewSummary: "★★★★★ 4.9 from 2,300+ reviews",
    watermarkText: "NACRE",
    bgImage: "",
    bgColor: "#9c624e",
    ...props,
  };

  const bgSrc = p.bgImage || FALLBACK_CLINIC;
  const pillSrc = p.pillImage || bgSrc;
  const navLinks = Array.isArray(p.navItems) && p.navItems.length > 0 ? p.navItems : DEFAULT_HERO_NAV;
  const tags = String(p.techTags || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <section
      data-lb-hero-section="true"
      style={{ backgroundColor: p.bgColor || "#9c624e" }}
      className="@container relative overflow-hidden rounded-3xl text-white"
    >
      <img
        src={bgSrc}
        alt={p.brandName}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(84,48,37,0.72) 0%, rgba(84,48,37,0.38) 55%, rgba(84,48,37,0.28) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col justify-between px-5 pt-5 pb-4 @md:px-10 @lg:min-h-[620px] @lg:px-12">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <span>✺</span>
            <span>{p.brandName}</span>
          </div>

          {p.inHeroNav !== false && (
            <nav aria-label="Hero clinic navigation" className="hidden items-center gap-6 @md:flex">
              {navLinks.map((item, i) => {
                const targetHref = normalizeHeroHref(item.href);
                return (
                  <a
                    key={item.id || i}
                    href={targetHref}
                    onClick={(e) => scrollToHeroTarget(e, targetHref)}
                    className="text-xs font-medium text-white/90 transition hover:text-white"
                  >
                    {item.label || `Link ${i + 1}`}
                  </a>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-3">
            <a
              href={p.primaryCtaHref || "#contact"}
              className="hidden items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-neutral-900 @sm:inline-flex"
            >
              <span>{p.primaryCtaText}</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <span
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center rounded-md text-white @lg:hidden"
            >
              ☰
            </span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 items-end gap-8 @lg:mt-10 @lg:grid-cols-12">
          <div className="min-w-0 text-left @lg:col-span-6">
            <h1 className="font-serif text-4xl font-normal leading-[1.05] text-white @sm:text-5xl @lg:text-6xl">
              <span className="block">{p.headlineBefore}</span>
              <span className="mt-1.5 inline-flex flex-wrap items-center gap-2.5">
                <span>by</span>
                <span className="inline-flex h-10 w-20 overflow-hidden rounded-full border border-white/50 align-middle @lg:h-12 @lg:w-24">
                  <img src={pillSrc} alt="" className="h-full w-full object-cover" />
                </span>
                <span className="italic">{p.headlineAfter}</span>
              </span>
            </h1>

            <p className="mt-4 max-w-md text-xs leading-relaxed text-white/90 @lg:text-sm">
              {p.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={p.consultationHref || "#contact"}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-neutral-900"
              >
                <span>{p.consultationText}</span>
                <ArrowUpRight className="size-3.5" />
              </a>
              <a
                href={p.treatmentsHref || "#treatments"}
                className="rounded-full border border-white/45 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-xs"
              >
                {p.treatmentsText}
              </a>
            </div>

            {tags.length > 0 ? (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[10px] font-bold tracking-widest text-white/75 uppercase">
                  {p.techLabel}
                </span>
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col items-start gap-6 @lg:col-span-6 @lg:items-end">
            <div className="w-full max-w-xs rounded-2xl border border-white/25 bg-white/15 p-4 text-left text-white backdrop-blur-md">
              <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase">
                <span className="text-white/75">{p.sessionBadge}</span>
                <span className="text-emerald-200">{p.sessionStatus}</span>
              </div>
              <div className="mt-1.5 font-serif text-xl text-white">{p.sessionTitle}</div>
              <div className="mt-0.5 text-xs text-white/80">{p.sessionMeta}</div>
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                <span className="h-1 rounded-full bg-white" />
                <span className="h-1 rounded-full bg-white" />
                <span className="h-1 rounded-full bg-white" />
                <span className="h-1 rounded-full bg-white/30" />
              </div>
              <div className="mt-2 text-[11px] text-white/80">{p.sessionProgressText}</div>
            </div>

            <div className="text-left @lg:text-right">
              <div className="font-serif text-4xl text-white @lg:text-5xl">{p.statNumber}</div>
              <p className="mt-1 max-w-xs text-xs text-white/85">{p.statLabel}</p>
              <p className="mt-1.5 text-[11px] text-white/80">{p.reviewSummary}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden text-center font-serif text-5xl leading-[0.82] tracking-wider text-white/25 uppercase select-none @sm:text-7xl @lg:text-[7.5rem]">
          {p.watermarkText}
        </div>
      </div>
    </section>
  );
}

