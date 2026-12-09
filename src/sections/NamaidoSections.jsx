import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { X } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function NamaidoWhySection({
  heading = "Why Polyurethane? Why Namaido?",
  subheading = "High-performance elastomeric solutions engineered for durability, impact resistance, and precision fit.",
  bgColor = "#0f172a",
  bgImage = "",
  cards = [
    {
      id: "nw1",
      title: "Extreme Abrasion Resistance",
      description: "Outlasts conventional rubber and plastics in high-wear rollers, liners, and seals.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%205%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "nw2",
      title: "Custom Cast & Metal Bonding",
      description: "Precision polyurethane-to-metal bonding tailored to your exact industrial drawings.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%206%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "nw3",
      title: "Chemical & Oil Resilience",
      description: "Maintains structural integrity across harsh industrial lubricants and solvents.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%207%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
  ],
  animation = { enabled: true, duration: 0.75, stagger: 0.14 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const [activeId, setActiveId] = useState(null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-namaido-card", {
        y: 42,
        opacity: 0,
        duration: Number(animation.duration) || 0.75,
        stagger: Number(animation.stagger) || 0.14,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { scroller: scope.current?.closest("main") || undefined, trigger: scope.current, start: "top 82%", once: true },
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [replayKey, cards.length, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  useEffect(() => {
    const isMobile = () => window.matchMedia("(max-width: 767px)").matches;
    const onScroll = () => {
      if (!isMobile() || !scope.current) return;
      const midY = window.innerHeight / 2;
      let bestId = null;
      let bestDist = Infinity;
      scope.current.querySelectorAll("[data-nw-id]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY) {
          const dist = Math.abs(rect.top + rect.height / 2 - midY);
          if (dist < bestDist) {
            bestDist = dist;
            bestId = el.getAttribute("data-nw-id");
          }
        }
      });
      if (bestId) setActiveId(bestId);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [cards]);

  return (
    <section
      ref={scope}
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="relative bg-cover bg-center py-20 text-white @sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">NAMAIDO MANUFACTURING</span>
          <h2 className="font-display wrap-break-word mt-2 text-3xl font-extrabold tracking-tight @sm:text-5xl">{heading}</h2>
          <p className="mt-4 text-sm text-slate-300 @sm:text-base">{subheading}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 @3xl:grid-cols-3">
          {cards.map((card) => {
            const isRevealed = activeId === card.id;
            return (
              <div
                key={card.id}
                data-nw-id={card.id}
                onClick={() => setActiveId(isRevealed ? null : card.id)}
                className="lb-namaido-card group relative flex h-80 cursor-pointer flex-col justify-end overflow-hidden rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-lg"
              >
                <img
                  src={card.image}
                  alt={card.title}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                    isRevealed ? "scale-105 opacity-75" : "opacity-25 group-hover:scale-105 group-hover:opacity-75"
                  }`}
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/55 to-transparent" />
                <div
                  className={`relative z-10 transition-transform duration-300 ${
                    isRevealed ? "-translate-y-2" : "group-hover:-translate-y-2"
                  }`}
                >
                  <h3 className="font-display wrap-break-word text-xl font-bold text-white">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{card.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function NamaidoProductsShowcase({
  heading = "Products Showcase — QUARETHANE®",
  subheading = "Click any product to inspect technical specs and durometer capabilities.",
  bgColor = "#ffffff",
  bgImage = "",
  cards = [
    {
      id: "np1",
      title: "QUARETHANE® Heavy-Duty Rollers",
      description: "High-load industrial drive and idler rollers with zero-delamination core bonding.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%208%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "np2",
      title: "Custom Cast Pads & Bumpers",
      description: "Shock-absorbing wear pads, scraper blades, and vibration mounts.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%209%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "np3",
      title: "Precision Seals & Bushings",
      description: "CNC-finished and custom-molded elastomeric seals for hydraulic and mechanical assemblies.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2010%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
  ],
  animation = { enabled: true, duration: 0.7, stagger: 0.14 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const [modalItem, setModalItem] = useState(null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-np-card", {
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
    { scope, dependencies: [replayKey, cards.length, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  return (
    <section
      ref={scope}
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="relative bg-cover bg-center py-20 @sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display wrap-break-word text-3xl font-extrabold tracking-tight text-slate-900 @sm:text-4xl">{heading}</h2>
          <p className="mt-3 text-sm text-slate-600 @sm:text-base">{subheading}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 @3xl:grid-cols-3">
          {cards.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setModalItem(item)}
              className="lb-np-card group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-500/60 hover:shadow-lg"
            >
              <div className="aspect-4/3 w-full overflow-hidden bg-slate-100">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <span className="text-[11px] font-bold tracking-wider text-amber-600 uppercase">QUARETHANE SERIES</span>
                <h3 className="font-display wrap-break-word mt-1 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {modalItem && (
        <div
          onClick={() => setModalItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-6 text-slate-900 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setModalItem(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-5" />
            </button>
            <img src={modalItem.image} alt={modalItem.title} className="aspect-16/9 w-full rounded-xl object-cover" />
            <span className="mt-4 inline-block text-xs font-bold tracking-wider text-amber-600 uppercase">
              QUARETHANE® SPECIFICATION
            </span>
            <h3 className="font-display wrap-break-word mt-1 text-2xl font-bold">{modalItem.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{modalItem.description}</p>
          </div>
        </div>
      )}
    </section>
  );
}



