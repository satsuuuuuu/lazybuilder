import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function AnimatedCardGrid({
  heading = "Core Capabilities",
  subheading = "Scroll-triggered upward card cascade with hover & mobile center-viewport image reveal.",
  bgColor = "#ffffff",
  bgImage = "",
  cards = [
    {
      id: "c1",
      title: "Precision Engineering",
      description: "High-tolerance components built for demanding environments.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%201%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "c2",
      title: "Rapid Prototyping",
      description: "From CAD concept to tested production parts on accelerated timelines.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%202%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "c3",
      title: "Quality Assurance",
      description: "End-to-end inspection and material traceability on every batch.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%203%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
  ],
  animation = { enabled: true, duration: 0.7, stagger: 0.14 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const [centeredId, setCenteredId] = useState(null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-grid-card", {
        y: 44,
        opacity: 0,
        duration: Number(animation.duration) || 0.7,
        stagger: Number(animation.stagger) || 0.14,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { scroller: scope.current?.closest("main") || undefined,
          trigger: scope.current,
          start: "top 82%",
          once: true,
        },
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [replayKey, cards.length, animation?.enabled, animation?.duration, animation?.stagger] }
  );

  useEffect(() => {
    const isMobile = () => window.matchMedia("(max-width: 767px)").matches;
    const onScroll = () => {
      if (!isMobile() || !scope.current) {
        setCenteredId(null);
        return;
      }
      const midY = window.innerHeight / 2;
      let bestId = null;
      let bestDist = Infinity;
      scope.current.querySelectorAll("[data-card-id]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY) {
          const dist = Math.abs(rect.top + rect.height / 2 - midY);
          if (dist < bestDist) {
            bestDist = dist;
            bestId = el.getAttribute("data-card-id");
          }
        }
      });
      setCenteredId(bestId);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [cards]);

  return (
    <section
      id="features"
      ref={scope}
      style={{
        backgroundColor: bgColor,
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
      }}
      className="relative bg-cover bg-center py-20 @sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display wrap-break-word text-3xl font-bold tracking-tight text-slate-900 @sm:text-4xl">
            {heading}
          </h2>
          <p className="mt-3 text-base text-slate-600">{subheading}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 @3xl:grid-cols-3">
          {cards.map((card) => {
            const active = centeredId === card.id;
            return (
              <article
                key={card.id}
                data-card-id={card.id}
                className="lb-grid-card group relative flex h-80 flex-col justify-end overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm"
              >
                {card.image && (
                  <img
                    src={card.image}
                    alt={card.title}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                      active ? "scale-105 opacity-75" : "opacity-35 group-hover:scale-105 group-hover:opacity-75"
                    }`}
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
                <div
                  className={`relative z-10 transition-transform duration-300 ${
                    active ? "-translate-y-2" : "group-hover:-translate-y-2"
                  }`}
                >
                  <h3 className="font-display wrap-break-word text-xl font-bold">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{card.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}



