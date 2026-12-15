import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function HeroSplitSpotlight({
  eyebrow = "FEATURED COLLECTION",
  title = "Crafted For Modern Digital Products",
  subtitle = "A clean centered spotlight hero with smooth scale-in typography and dual action triggers.",
  primaryText = "Start Building",
  primaryHref = "#features",
  secondaryText = "View Showcase",
  secondaryHref = "#carousel",
  bgColor = "#090d16",
  bgImage = "",
  animation = { enabled: true, duration: 0.85, stagger: 0.12 },
  replayKey = 0,
}) {
  const scope = useRef(null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-spot-item", {
        y: 28,
        opacity: 0,
        duration: Number(animation.duration) || 0.85,
        stagger: Number(animation.stagger) || 0.12,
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
      className="relative overflow-hidden bg-cover bg-center py-24 text-center text-white @sm:py-32"
    >
      {bgImage && <div className="absolute inset-0 bg-slate-950/75" />}
      <div className="relative mx-auto max-w-4xl px-6">
        <p className="lb-spot-item text-xs font-bold tracking-[0.22em] text-brand-500 uppercase">
          {eyebrow}
        </p>
        <h1 className="lb-spot-item font-display wrap-break-word mt-4 text-4xl font-extrabold tracking-tight @sm:text-6xl">
          {title}
        </h1>
        <p className="lb-spot-item mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 @sm:text-lg">
          {subtitle}
        </p>
        <div className="lb-spot-item mt-9 flex flex-wrap items-center justify-center gap-4">
          <a
            href={primaryHref}
            className="rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-500"
          >
            {primaryText}
          </a>
          <a
            href={secondaryHref}
            className="rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            {secondaryText}
          </a>
        </div>
      </div>
    </section>
  );
}



