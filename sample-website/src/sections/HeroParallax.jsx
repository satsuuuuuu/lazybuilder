import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function HeroParallax({
  badge = "NEXT-GEN PLATFORM",
  title = "Build & Launch Sites Without Friction",
  subtitle = "Pick animated sections, customize copy, images, and backgrounds, and export an independent site in seconds.",
  ctaText = "Explore Sections",
  ctaHref = "#features",
  bgColor = "#0f172a",
  bgImage = "",
  heroImage = "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%204%3C%2Ftext%3E%3C%2Fsvg%3E",
  animation = { enabled: true, duration: 0.8, stagger: 0.12 },
  replayKey = 0,
}) {
  const scope = useRef(null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-hero-stagger", {
        y: 32,
        opacity: 0,
        duration: Number(animation.duration) || 0.8,
        stagger: Number(animation.stagger) || 0.12,
        ease: "power3.out",
        clearProps: "all",
      });
      gsap.from(".lb-hero-media", {
        scale: 0.94,
        opacity: 0,
        duration: (Number(animation.duration) || 0.8) * 1.15,
        delay: 0.15,
        ease: "power3.out",
        clearProps: "all",
      });
    },
    { scope, dependencies: [replayKey, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  return (
    <section
      ref={scope}
      style={{
        backgroundColor: bgColor,
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
      }}
      className="relative overflow-hidden bg-cover bg-center py-20 text-white @sm:py-28"
    >
      {bgImage && <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px]" />}
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 @5xl:grid-cols-12">
        <div className="@5xl:col-span-7">
          <span className="lb-hero-stagger inline-block rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wider uppercase">
            {badge}
          </span>
          <h1 className="lb-hero-stagger font-display wrap-break-word mt-5 text-4xl font-extrabold tracking-tight @sm:text-6xl">
            {title}
          </h1>
          <p className="lb-hero-stagger mt-5 max-w-2xl text-base leading-relaxed text-slate-300 @sm:text-lg">
            {subtitle}
          </p>
          <div className="lb-hero-stagger mt-8 flex flex-wrap gap-4">
            <a
              href={ctaHref}
              className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-500 hover:shadow-lg"
            >
              {ctaText}
            </a>
          </div>
        </div>
        {heroImage && (
          <div className="lb-hero-media @5xl:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-2 shadow-2xl">
              <img
                src={heroImage}
                alt={title}
                className="aspect-4/3 w-full rounded-xl object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}



