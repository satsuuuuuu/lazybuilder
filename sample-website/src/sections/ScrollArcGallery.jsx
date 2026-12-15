import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ScrollArcGallery({
  headlineBefore = "Discover the",
  headlineAccent = "transformative power",
  headlineAfter = "of expert care — whether it’s your first visit or your weekly ritual.",
  accentColor = "#b45309",
  ctaText = "Contact Us",
  ctaHref = "#contact",
  bgColor = "#f5f2eb",
  bgImage = "",
  cards = [
    {
      id: "arc1",
      title: "Precision Styling",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2011%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "arc2",
      title: "Silk Movement",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2012%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "arc3",
      title: "Botanical Wash",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2013%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "arc4",
      title: "Sculpted Finish",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2014%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "arc5",
      title: "Gloss & Repair",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2015%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
  ],
  stats = [
    { id: "st1", value: "12+", label: "Years of expert beauty care" },
    { id: "st2", value: "15k+", label: "Treatments delivered with love" },
    { id: "st3", value: "4.9★", label: "Average rating from our clients" },
  ],
  animation = { enabled: true, duration: 0.8, stagger: 0.1 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const count = cards.length;

  const cardSizeClass =
    count <= 4
      ? "w-44 @5xl:w-52"
      : count === 5
      ? "w-40 @5xl:w-48"
      : count === 6
      ? "w-32 @5xl:w-40"
      : "w-28 @5xl:w-32";

  const gapClass = count >= 6 ? "gap-3 @5xl:gap-4" : "gap-4 @5xl:gap-5";

  useGSAP(
    () => {
      if (!scope.current) return;
      const items = gsap.utils.toArray(".lb-arc-card", scope.current);
      if (!items.length) return;

      gsap.killTweensOf(items);
      gsap.set(items, { clearProps: "all" });

      if (!animation?.enabled) return;

      const mid = (items.length - 1) / 2;
      const scrollerEl = scope.current.closest("main");
      const useCustomScroller =
        scrollerEl && scrollerEl.scrollHeight > scrollerEl.clientHeight + 20;

      const maxDrop = count >= 6 ? 76 : 92;
      const maxAngle = count >= 6 ? 18 : 22;
      const maxSpread = count >= 6 ? 20 : 34;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scope.current,
          scroller: useCustomScroller ? scrollerEl : undefined,
          start: "top 68%",
          end: () => `+=${Math.round(window.innerHeight * 1.5)}`,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      items.forEach((card, idx) => {
        const norm = mid > 0 ? (idx - mid) / mid : 0;
        tl.to(
          card,
          {
            x: norm * maxSpread,
            y: Math.pow(Math.abs(norm), 1.8) * maxDrop,
            rotation: norm * maxAngle,
            ease: "none",
          },
          0
        );
      });

      if (replayKey > 0) {
        gsap.fromTo(
          items,
          { x: 0, y: 0, rotation: 0 },
          {
            x: (i) => ((i - mid) / (mid || 1)) * maxSpread,
            y: (i) => Math.pow(Math.abs((i - mid) / (mid || 1)), 1.8) * maxDrop,
            rotation: (i) => ((i - mid) / (mid || 1)) * maxAngle,
            duration: Number(animation.duration) || 0.8,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
          }
        );
      }
      ScrollTrigger.refresh();
    },
    {
      scope,
      dependencies: [replayKey, count, animation?.enabled, animation?.duration],
      revertOnUpdate: true,
    }
  );

  return (
    <section
      ref={scope}
      data-lb-scroll-arc
      style={{
        backgroundColor: bgColor,
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
      }}
      className="relative overflow-hidden bg-cover bg-center py-16 text-stone-900 @3xl:py-24"
    >
      {bgImage && <div className="absolute inset-0 bg-[#f5f2eb]/85" />}

      {/* Desktop Straight-to-Curved Fan Row */}
      <div className="relative mx-auto hidden max-w-6xl px-6 @3xl:block">
        <div className={`flex items-center justify-center pt-2 pb-24 ${gapClass}`}>
          {cards.map((card, idx) => (
            <div
              key={card.id || idx}
              className={`lb-arc-card aspect-square shrink-0 overflow-hidden rounded-2xl bg-stone-200 shadow-sm will-change-transform ${cardSizeClass}`}
            >
              <img
                src={card.image}
                alt={card.title || `Gallery ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Editorial Statement + 3 Metrics + Contact Us Button */}
      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center @3xl:mt-2">
        <h2 className="font-serif text-2xl leading-snug font-normal tracking-tight text-stone-900 @3xl:text-4xl @3xl:leading-tight">
          {headlineBefore}{" "}
          <em style={{ color: accentColor }} className="italic">
            {headlineAccent}
          </em>{" "}
          {headlineAfter}
        </h2>

        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 @3xl:mt-14 @3xl:grid-cols-3 @3xl:gap-8">
          {stats.map((st, idx) => {
            const isLastOdd = stats.length === 3 && idx === 2;
            return (
              <div
                key={st.id || idx}
                className={`flex flex-col items-center ${isLastOdd ? "col-span-2 @3xl:col-span-1" : ""}`}
              >
                <span className="font-serif text-4xl font-light tracking-tight text-stone-900 @3xl:text-5xl">
                  {st.value}
                </span>
                <span className="mt-2 max-w-[160px] text-xs leading-relaxed text-stone-600 @3xl:text-sm">
                  {st.label}
                </span>
              </div>
            );
          })}
        </div>

        {ctaText && (
          <div className="mt-10 @3xl:mt-12">
            <a
              href={ctaHref || "#contact"}
              className="inline-flex items-center justify-center rounded-full bg-stone-900 px-8 py-3.5 text-sm font-medium tracking-wide text-stone-50 transition hover:bg-stone-800"
            >
              {ctaText}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}


