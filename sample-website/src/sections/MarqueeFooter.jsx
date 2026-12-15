export function MarqueeFooter({
  brandName = "LazyBuilder Site",
  tagline = "Engineered for speed, clarity, and effortless deployment.",
  marqueeTop = "DESIGN • ANIMATE • CUSTOMIZE • EXPORT • DEPLOY •",
  marqueeBottom = "INDEPENDENT CODE • ZERO LOCK-IN • TAILWIND V4 • GSAP MOTION •",
  bgColor = "#090d16",
  bgImage = "",
  copyright = "© 2026 All rights reserved.",
}) {
  return (
    <footer
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="overflow-hidden bg-cover bg-center pt-14 pb-10 text-white"
    >
      <div className="space-y-3 border-y border-white/10 py-5 select-none">
        <div className="flex w-max animate-marquee-left gap-8 text-2xl font-extrabold tracking-widest text-white/20 uppercase">
          <span>{marqueeTop}</span>
          <span>{marqueeTop}</span>
          <span>{marqueeTop}</span>
          <span>{marqueeTop}</span>
        </div>
        <div className="flex w-max animate-marquee-right gap-8 text-2xl font-extrabold tracking-widest text-brand-500/40 uppercase">
          <span>{marqueeBottom}</span>
          <span>{marqueeBottom}</span>
          <span>{marqueeBottom}</span>
          <span>{marqueeBottom}</span>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-400 @sm:flex-row">
        <div>
          <span className="font-display wrap-break-word text-base font-bold text-white">{brandName}</span>
          <span className="ml-3">{tagline}</span>
        </div>
        <p>{copyright}</p>
      </div>
    </footer>
  );
}



