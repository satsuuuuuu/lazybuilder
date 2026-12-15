import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

const DEFAULT_NAV_ITEMS = [
  { id: "nav_1", label: "Home", href: "#hero" },
  { id: "nav_2", label: "Services", href: "#services" },
  { id: "nav_3", label: "About", href: "#about" },
  { id: "nav_4", label: "Contact", href: "#contact" },
];

function normalizeNavItems(items) {
  if (!Array.isArray(items) || items.length === 0) return DEFAULT_NAV_ITEMS;
  return items.map((item, idx) => ({
    id: item.id || `nav_${idx + 1}`,
    label: typeof item.label === "string" ? item.label : `Link ${idx + 1}`,
    href: typeof item.href === "string" && item.href.trim() ? item.href.trim() : "#contact",
  }));
}

function BrandMark({ logoImage, brandName, dark = false }) {
  const hasLogo = typeof logoImage === "string" && logoImage.trim().length > 0;
  const hasName = typeof brandName === "string" && brandName.trim().length > 0;

  return (
    <span className="inline-flex items-center gap-2.5">
      {hasLogo && (
        <img
          src={logoImage}
          alt={hasName ? brandName : "Site logo"}
          data-lb-navbar-logo="true"
          className="h-8 w-auto max-w-[140px] rounded object-contain"
        />
      )}
      {hasName && (
        <span
          className={
            dark
              ? "text-sm font-black tracking-[0.14em] text-white uppercase"
              : "font-display text-base font-extrabold tracking-tight text-[#111827]"
          }
        >
          {brandName}
        </span>
      )}
    </span>
  );
}

export function NavbarClassic(props = {}) {
  const [open, setOpen] = useState(false);
  const p = {
    brandName: "BrandStudio",
    logoImage: "",
    ctaText: "Get Started",
    ctaHref: "#contact",
    stickyNav: true,
    bgColor: "#ffffff",
    accentColor: "#2563EB",
    navItems: DEFAULT_NAV_ITEMS,
    ...props,
  };

  const links = normalizeNavItems(p.navItems);

  return (
    <header
      style={{ backgroundColor: p.bgColor || "#ffffff" }}
      className={`@container ${p.stickyNav !== false ? "sticky top-0 z-40" : "relative"} border-b-2 border-[#111827] text-[#111827]`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 @lg:px-8">
        <a href="#hero" className="inline-flex items-center gap-2 text-[#111827]">
          <BrandMark logoImage={p.logoImage} brandName={p.brandName} />
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 @md:flex">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="text-xs font-bold text-slate-700 transition hover:text-[#111827]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {p.ctaText ? (
            <a
              href={p.ctaHref || "#contact"}
              style={{ backgroundColor: p.accentColor || "#2563EB" }}
              className="hidden items-center gap-1.5 rounded-xl border-2 border-[#111827] px-3.5 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#111827] transition hover:-translate-y-0.5 @sm:inline-flex"
            >
              <span>{p.ctaText}</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          ) : null}

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex size-9 items-center justify-center rounded-xl border-2 border-[#111827] bg-[#F4F5F7] text-[#111827] @md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-2 border-t-2 border-[#111827] bg-white px-5 py-4 @md:hidden">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-2.5 py-2 text-xs font-bold text-[#111827] hover:bg-[#F4F5F7]"
            >
              {item.label}
            </a>
          ))}
          {p.ctaText ? (
            <a
              href={p.ctaHref || "#contact"}
              onClick={() => setOpen(false)}
              style={{ backgroundColor: p.accentColor || "#2563EB" }}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#111827] px-3.5 py-2 text-xs font-bold text-white"
            >
              <span>{p.ctaText}</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          ) : null}
        </div>
      )}
    </header>
  );
}

export function NavbarCenteredPill(props = {}) {
  const [open, setOpen] = useState(false);
  const p = {
    brandName: "Atelier",
    logoImage: "",
    ctaText: "Book Now",
    ctaHref: "#contact",
    stickyNav: true,
    bgColor: "#F4F5F7",
    accentColor: "#111827",
    navItems: DEFAULT_NAV_ITEMS,
    ...props,
  };

  const links = normalizeNavItems(p.navItems);

  return (
    <header
      style={{ backgroundColor: p.bgColor || "#F4F5F7" }}
      className={`@container ${p.stickyNav !== false ? "sticky top-0 z-40" : "relative"} px-4 py-3 text-[#111827]`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border-2 border-[#111827] bg-white px-4 py-2.5 shadow-[3px_3px_0px_#111827]">
        <a href="#hero" className="inline-flex items-center gap-2 text-[#111827]">
          <BrandMark logoImage={p.logoImage} brandName={p.brandName} />
        </a>

        <nav
          aria-label="Centered navigation"
          className="hidden items-center gap-1 rounded-full bg-[#F4F5F7] p-1 @md:flex"
        >
          {links.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="rounded-full px-3.5 py-1 text-xs font-bold text-slate-700 transition hover:bg-white hover:text-[#111827]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {p.ctaText ? (
            <a
              href={p.ctaHref || "#contact"}
              style={{ backgroundColor: p.accentColor || "#111827" }}
              className="hidden rounded-full px-4 py-1.5 text-xs font-bold text-white transition hover:opacity-90 @sm:inline-flex"
            >
              {p.ctaText}
            </a>
          ) : null}
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex size-8 items-center justify-center rounded-full border border-[#111827] bg-[#F4F5F7] text-[#111827] @md:hidden"
          >
            {open ? <X className="size-3.5" /> : <Menu className="size-3.5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-6xl space-y-1.5 rounded-2xl border-2 border-[#111827] bg-white p-3 @md:hidden">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-xs font-bold text-[#111827] hover:bg-[#F4F5F7]"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}

export function NavbarDarkAction(props = {}) {
  const [open, setOpen] = useState(false);
  const p = {
    brandName: "VANGUARD",
    logoImage: "",
    ctaText: "Contact Us",
    ctaHref: "#contact",
    stickyNav: true,
    bgColor: "#111827",
    accentColor: "#F59E0B",
    navItems: DEFAULT_NAV_ITEMS,
    ...props,
  };

  const links = normalizeNavItems(p.navItems);

  return (
    <header
      style={{ backgroundColor: p.bgColor || "#111827" }}
      className={`@container ${p.stickyNav !== false ? "sticky top-0 z-40" : "relative"} border-b border-white/15 text-white`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 @lg:px-8">
        <a href="#hero" className="inline-flex items-center gap-2 text-white">
          <BrandMark logoImage={p.logoImage} brandName={p.brandName} dark />
        </a>

        <nav aria-label="Dark navigation" className="hidden items-center gap-6 @md:flex">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="text-xs font-semibold tracking-wide text-white/80 transition hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {p.ctaText ? (
            <a
              href={p.ctaHref || "#contact"}
              style={{ backgroundColor: p.accentColor || "#F59E0B" }}
              className="hidden rounded-lg px-3.5 py-1.5 text-xs font-extrabold text-[#111827] transition hover:opacity-90 @sm:inline-flex"
            >
              {p.ctaText}
            </a>
          ) : null}
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white @md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-1.5 border-t border-white/15 bg-[#111827] px-5 py-3 @md:hidden">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-xs font-semibold text-white/85 hover:bg-white/10"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
