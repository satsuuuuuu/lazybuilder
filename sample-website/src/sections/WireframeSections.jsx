import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Layout 1: Left Image + Right Text Block */
export function SplitMediaSection({
  eyebrow = "OVERVIEW",
  heading = "Engineered For Real-World Performance",
  body = "Pair crisp product photography with concise, high-impact specifications. Stacks cleanly on mobile viewports and slides in smoothly on scroll.",
  ctaText = "Learn More",
  ctaHref = "#",
  image = "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2016%3C%2Ftext%3E%3C%2Fsvg%3E",
  bgColor = "#ffffff",
  bgImage = "",
  animation = { enabled: true, duration: 0.75, stagger: 0.12 },
  replayKey = 0,
}) {
  const scope = useRef(null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-split-img", {
        x: -36,
        opacity: 0,
        duration: Number(animation.duration) || 0.75,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { scroller: scope.current?.closest("main") || undefined, trigger: scope.current, start: "top 82%", once: true },
      });
      gsap.from(".lb-split-copy", {
        x: 36,
        opacity: 0,
        duration: Number(animation.duration) || 0.75,
        stagger: Number(animation.stagger) || 0.12,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { scroller: scope.current?.closest("main") || undefined, trigger: scope.current, start: "top 82%", once: true },
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [replayKey, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  return (
    <section
      ref={scope}
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="relative bg-cover bg-center py-16 @sm:py-24"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 @3xl:grid-cols-12">
        <div className="lb-split-img overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm @3xl:col-span-6">
          <img
            src={image}
            alt={heading}
            className="aspect-4/3 w-full object-cover transition-transform duration-700 hover:scale-105"
          />
        </div>
        <div className="space-y-4 @3xl:col-span-6">
          <span className="lb-split-copy inline-block text-xs font-bold tracking-widest text-brand-600 uppercase">
            {eyebrow}
          </span>
          <h2 className="lb-split-copy font-display wrap-break-word text-2xl font-bold tracking-tight text-slate-900 @sm:text-4xl">
            {heading}
          </h2>
          <p className="lb-split-copy text-sm leading-relaxed text-slate-600 @sm:text-base">{body}</p>
          {ctaText && (
            <div className="lb-split-copy pt-2">
              <a
                href={ctaHref}
                className="inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                {ctaText}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* Layout 2 & 4: Multi-Column Image-Top Feature Cards (2-Col or 3-Col) */
export function ImageCardsColumns({
  heading = "Featured Solutions",
  subheading = "Responsive multi-column cards with staggered scroll entrance and hover lift.",
  columns = 2,
  bgColor = "#f8fafc",
  bgImage = "",
  cards = [
    {
      id: "fc1",
      title: "Custom Molded Components",
      description: "Precision-cast parts engineered for high abrasion and impact resistance.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2017%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "fc2",
      title: "Industrial Rollers & Wheels",
      description: "Heavy-duty load-bearing surfaces built for continuous line operation.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2018%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
  ],
  animation = { enabled: true, duration: 0.7, stagger: 0.14 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const gridClass = columns === 3 ? "grid-cols-1 @3xl:grid-cols-3" : "grid-cols-1 @3xl:grid-cols-2";

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-col-card", {
        y: 36,
        opacity: 0,
        duration: Number(animation.duration) || 0.7,
        stagger: Number(animation.stagger) || 0.14,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { scroller: scope.current?.closest("main") || undefined, trigger: scope.current, start: "top 82%", once: true },
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [replayKey, cards.length, columns, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  return (
    <section
      ref={scope}
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="relative bg-cover bg-center py-16 @sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display wrap-break-word text-2xl font-bold tracking-tight text-slate-900 @sm:text-4xl">{heading}</h2>
          {subheading && <p className="mt-3 text-sm text-slate-600 @sm:text-base">{subheading}</p>}
        </div>

        <div className={`mt-12 grid gap-8 ${gridClass}`}>
          {cards.map((card) => (
            <article
              key={card.id}
              className="lb-col-card group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md"
            >
              <div className="aspect-16/10 w-full overflow-hidden bg-slate-100">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display wrap-break-word text-lg font-bold text-slate-900 @sm:text-xl">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Layout 3: Asymmetric Gallery Mosaic (2 Stacked Left Thumbnails + 1 Large Right Feature Image) */
export function AsymmetricGallery({
  heading = "Visual Showcase",
  subheading = "Tap any thumbnail to spotlight it in the main stage.",
  bgColor = "#ffffff",
  bgImage = "",
  topThumbImage = "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2019%3C%2Ftext%3E%3C%2Fsvg%3E",
  bottomThumbImage = "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2020%3C%2Ftext%3E%3C%2Fsvg%3E",
  mainFeatureImage = "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2021%3C%2Ftext%3E%3C%2Fsvg%3E",
  caption = "Precision tooling and surface finish inspection.",
  animation = { enabled: true, duration: 0.75, stagger: 0.15 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const [activeSrc, setActiveSrc] = useState(null);
  const displayMain = activeSrc || mainFeatureImage;

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-mosaic-tile", {
        scale: 0.94,
        opacity: 0,
        duration: Number(animation.duration) || 0.75,
        stagger: Number(animation.stagger) || 0.15,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { scroller: scope.current?.closest("main") || undefined, trigger: scope.current, start: "top 82%", once: true },
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [replayKey, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  return (
    <section
      ref={scope}
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="relative bg-cover bg-center py-16 @sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display wrap-break-word text-2xl font-bold tracking-tight text-slate-900 @sm:text-4xl">{heading}</h2>
          <p className="mt-2 text-sm text-slate-600 @sm:text-base">{subheading}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 @3xl:grid-cols-12">
          <div className="grid grid-cols-2 gap-5 @3xl:col-span-4 @3xl:grid-cols-1">
            {[topThumbImage, bottomThumbImage, mainFeatureImage].slice(0, 2).map((src, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveSrc(src)}
                className="lb-mosaic-tile group relative aspect-4/3 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-left shadow-xs focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <img
                  src={src}
                  alt={`Gallery view ${idx + 1}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
            ))}
          </div>

          <div className="lb-mosaic-tile relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm @3xl:col-span-8">
            <img
              src={displayMain}
              alt={heading}
              className="aspect-4/3 h-full w-full object-cover transition-all duration-500"
            />
            {caption && (
              <div className="absolute right-0 bottom-0 left-0 bg-linear-to-t from-slate-950/85 to-transparent p-5 text-sm text-white">
                {caption}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* Layout 5: Four-Column Compact Grid */
export function FourColumnCompactGrid({
  heading = "Industries & Applications",
  bgColor = "#f8fafc",
  bgImage = "",
  cards = [
    { id: "q1", title: "Automotive", image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2022%3C%2Ftext%3E%3C%2Fsvg%3E" },
    { id: "q2", title: "Logistics", image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2023%3C%2Ftext%3E%3C%2Fsvg%3E" },
    { id: "q3", title: "Packaging", image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2024%3C%2Ftext%3E%3C%2Fsvg%3E" },
    { id: "q4", title: "Heavy Plant", image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2025%3C%2Ftext%3E%3C%2Fsvg%3E" },
  ],
  animation = { enabled: true, duration: 0.65, stagger: 0.1 },
  replayKey = 0,
}) {
  const scope = useRef(null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-quad-card", {
        y: 28,
        opacity: 0,
        duration: Number(animation.duration) || 0.65,
        stagger: Number(animation.stagger) || 0.1,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { scroller: scope.current?.closest("main") || undefined, trigger: scope.current, start: "top 85%", once: true },
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [replayKey, cards.length, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  return (
    <section
      ref={scope}
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="relative bg-cover bg-center py-16 @sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="font-display wrap-break-word text-center text-2xl font-bold tracking-tight text-slate-900 @sm:text-4xl">
          {heading}
        </h2>
        <div className="mt-10 grid grid-cols-2 gap-5 @sm:grid-cols-4">
          {cards.map((card) => (
            <div key={card.id} className="lb-quad-card group text-center">
              <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="font-display wrap-break-word mt-3 text-sm font-bold text-slate-900 @sm:text-base">{card.title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Layout 6: Two-Column Horizontal Media Rows */
export function HorizontalMediaPairs({
  heading = "Key Advantages",
  bgColor = "#ffffff",
  bgImage = "",
  cards = [
    {
      id: "hm1",
      title: "Superior Load Capacity",
      description: "Outperforms conventional rubber and plastics under continuous dynamic stress.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2026%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "hm2",
      title: "Custom Durometer Hardness",
      description: "Formulated from flexible elastomer grades to rigid structural polymers.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2027%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
  ],
  animation = { enabled: true, duration: 0.7, stagger: 0.15 },
  replayKey = 0,
}) {
  const scope = useRef(null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-hpair-item", {
        y: 26,
        opacity: 0,
        duration: Number(animation.duration) || 0.7,
        stagger: Number(animation.stagger) || 0.15,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { scroller: scope.current?.closest("main") || undefined, trigger: scope.current, start: "top 85%", once: true },
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [replayKey, cards.length, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  return (
    <section
      ref={scope}
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="relative bg-cover bg-center py-16 @sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="font-display wrap-break-word text-center text-2xl font-bold tracking-tight text-slate-900 @sm:text-4xl">
          {heading}
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-8 @5xl:grid-cols-2">
          {cards.map((card) => (
            <article
              key={card.id}
              className="lb-hpair-item group flex flex-col items-start gap-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition hover:border-brand-500/40 hover:bg-white hover:shadow-sm @sm:flex-row @sm:items-center"
            >
              <div className="aspect-square w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white @sm:w-36">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div>
                <h3 className="font-display wrap-break-word text-lg font-bold text-slate-900">{card.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{card.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}



