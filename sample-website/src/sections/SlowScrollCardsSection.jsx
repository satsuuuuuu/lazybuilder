import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { makeLocalPlaceholder } from "../utils/imageHelpers";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const IMG_BRIDAL = makeLocalPlaceholder("Bridal Beauty", "#7c6858", "#4f4035");
const IMG_FACIAL = makeLocalPlaceholder("Facial Rituals", "#68788a", "#3d4957");
const IMG_HAIR = makeLocalPlaceholder("Hair & Styling", "#4a4440", "#292523");

const FALLBACK_IMAGES = [IMG_BRIDAL, IMG_FACIAL, IMG_HAIR];

export function SlowScrollCardsSection({
  badge = "• BRIDAL",
  headlineBefore = "Bridal beauty for your",
  headlineAccent = "most important day",
  headlineAfter = "",
  accentColor = "#a85338",
  bgColor = "#f5f2eb",
  bgImage = "",
  cards = [
    {
      id: "sc1",
      title: "Bridal Beauty",
      description: "Complete hair, makeup and skincare packages for your most important day.",
      linkText: "Learn more →",
      linkHref: "#contact",
      image: IMG_BRIDAL,
    },
    {
      id: "sc2",
      title: "Facial Rituals",
      description: "Restorative facials using premium products that renew your skin and calm your mind.",
      linkText: "Learn more →",
      linkHref: "#contact",
      image: IMG_FACIAL,
    },
    {
      id: "sc3",
      title: "Hair & Styling",
      description: "Precision cuts, balayage and styling tailored to your face shape, lifestyle and taste.",
      linkText: "Learn more →",
      linkHref: "#contact",
      image: IMG_HAIR,
    },
  ],
  animation = { enabled: true, duration: 1.1, stagger: 0.14 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const gridRef = useRef(null);

  useGSAP(
    () => {
      if (!scope.current || !gridRef.current) return;
      const items = gsap.utils.toArray(".lb-slow-card", scope.current);
      if (!items.length) return;

      gsap.killTweensOf([gridRef.current, items]);
      gsap.set([gridRef.current, items], { clearProps: "all" });

      if (!animation?.enabled) return;

      const scrollerEl = scope.current.closest("main");
      const useCustomScroller =
        scrollerEl && scrollerEl.scrollHeight > scrollerEl.clientHeight + 20;

      gsap.set(gridRef.current, { maxWidth: "720px" });
      gsap.set(items, { y: 0, scale: 0.99 });

      gsap.to(gridRef.current, {
        maxWidth: "1152px",
        ease: "none",
        scrollTrigger: {
          trigger: scope.current,
          scroller: useCustomScroller ? scrollerEl : undefined,
          start: "top 75%",
          end: () => `+=${Math.round(window.innerHeight * 1.6)}`,
          scrub: 1.5,
          invalidateOnRefresh: true,
        },
      });

      gsap.to(items, {
        y: 0,
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: scope.current,
          scroller: useCustomScroller ? scrollerEl : undefined,
          start: "top 75%",
          end: () => `+=${Math.round(window.innerHeight * 1.6)}`,
          scrub: 1.5,
          invalidateOnRefresh: true,
        },
      });

      if (replayKey > 0) {
        gsap.fromTo(
          gridRef.current,
          { maxWidth: "720px" },
          {
            maxWidth: "1152px",
            duration: Number(animation.duration) || 1.1,
            ease: "power2.inOut",
          }
        );
      }
    },
    {
      scope,
      dependencies: [replayKey, cards.length, animation?.enabled, animation?.duration],
      revertOnUpdate: true,
    }
  );

  return (
    <section
      ref={scope}
      style={{
        backgroundColor: bgColor,
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
      }}
      className="relative overflow-hidden bg-cover bg-center px-4 py-14 text-stone-900 @3xl:px-10 @3xl:py-20"
    >
      {bgImage && <div className="absolute inset-0 bg-[#f5f2eb]/85" />}

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          {badge && (
            <p className="text-[11px] font-bold tracking-[0.18em] text-stone-700 uppercase">
              {badge}
            </p>
          )}
          <h2 className="mt-3 font-serif text-3xl leading-[1.15] font-normal tracking-tight text-stone-900 @3xl:text-5xl">
            {headlineBefore}{" "}
            {headlineAccent && (
              <em style={{ color: accentColor }} className="italic">
                {headlineAccent}
              </em>
            )}
            {headlineAfter ? ` ${headlineAfter}` : ""}
          </h2>
        </div>

        <div
          ref={gridRef}
          className="mx-auto mt-10 grid grid-cols-1 items-stretch gap-5 @3xl:grid-cols-3"
        >
          {cards.map((card, idx) => {
            const fallbackImg =
              FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length] ||
              makeLocalPlaceholder(card.title || `Card ${idx + 1}`, "#5c534a", "#38322c");
            return (
              <article
                key={card.id || idx}
                className="lb-slow-card relative flex h-full min-h-96 flex-col justify-end overflow-hidden rounded-2xl bg-stone-200 p-4 will-change-transform @3xl:min-h-[430px] @3xl:p-5"
              >
                <img
                  src={card.image || fallbackImg}
                  alt={card.title || `Card ${idx + 1}`}
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <div className="relative z-10 rounded-xl bg-[#f5f2eb]/95 p-4 text-left shadow-xs backdrop-blur-xs @3xl:p-5">
                  <h3 className="font-sans text-sm font-bold text-stone-900 @3xl:text-base">
                    {card.title}
                  </h3>
                  {card.description && (
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {card.description}
                    </p>
                  )}
                  {card.linkText && (
                    <a
                      href={card.linkHref || "#contact"}
                      style={{ color: accentColor }}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                    >
                      {card.linkText}
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
