import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { makeLocalPlaceholder } from "../utils/imageHelpers";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const DEFAULT_TOP_RIGHT_IMG = makeLocalPlaceholder("Studio Glow", "#a89f91", "#6e6559");
const DEFAULT_BOTTOM_LEFT_IMG = makeLocalPlaceholder("Expert Care", "#8c7a6b", "#57493e");

export function OfferBentoSection({
  badge = "• GET OFFER",
  headlineBefore = "Enjoy 20% off your first",
  headlineAccent = "beauty appointment",
  headlineAfter = "",
  accentColor = "#a85338",
  description = "Experience premium hair and beauty services at a special introductory price. Book your first appointment today and let our experts help you look and feel your best.",
  tags = "Valid for new clients only | Offer ends this month | Available on selected services",
  ctaText = "Contact Us",
  ctaHref = "#contact",
  ctaColor = "#a85338",
  featureTitle = "Premium hair care treatments",
  topRightImage = DEFAULT_TOP_RIGHT_IMG,
  bottomLeftImage = DEFAULT_BOTTOM_LEFT_IMG,
  promoLabel = "Introductory rate",
  promoHighlight = "20%",
  promoSuffix = "OFF",
  promoNote = "One offer per new client, per studio",
  bgColor = "#f5f2eb",
  bgImage = "",
  animation = { enabled: true, duration: 0.75, stagger: 0.1 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const tagList = String(tags || "")
    .split("|")
    .map((t) => t.trim())
    .filter(Boolean);

  useGSAP(
    () => {
      if (!scope.current) return;
      const tiles = gsap.utils.toArray(".lb-bento-tile", scope.current);
      if (!tiles.length) return;

      gsap.killTweensOf(tiles);
      gsap.set(tiles, { clearProps: "all" });

      if (!animation?.enabled) return;

      const scrollerEl = scope.current.closest("main");
      const useCustomScroller =
        scrollerEl && scrollerEl.scrollHeight > scrollerEl.clientHeight + 20;

      gsap.from(tiles, {
        y: 24,
        opacity: 0,
        immediateRender: false,
        duration: Number(animation.duration) || 0.75,
        stagger: Number(animation.stagger) || 0.1,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: {
          scroller: useCustomScroller ? scrollerEl : undefined,
          trigger: scope.current,
          start: "top 82%",
          once: true,
        },
      });
    },
    {
      scope,
      dependencies: [replayKey, animation?.enabled, animation?.duration, animation?.stagger],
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
      className="relative overflow-hidden bg-cover bg-center px-6 py-14 text-stone-900 @3xl:px-12 @3xl:py-20"
    >
      {bgImage && <div className="absolute inset-0 bg-[#f5f2eb]/85" />}

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 @4xl:grid-cols-12 @4xl:gap-12">
        {/* Left Editorial Column */}
        <div className="space-y-5 @4xl:col-span-5">
          {badge && (
            <p className="text-[11px] font-bold tracking-[0.16em] text-stone-700 uppercase">
              {badge}
            </p>
          )}

          <h2 className="font-serif text-3xl leading-[1.15] font-normal tracking-tight text-stone-900 @3xl:text-5xl">
            {headlineBefore}{" "}
            {headlineAccent && (
              <em style={{ color: accentColor }} className="italic">
                {headlineAccent}
              </em>
            )}
            {headlineAfter ? ` ${headlineAfter}` : ""}
          </h2>

          {description && (
            <p className="max-w-md text-sm leading-relaxed text-stone-600">
              {description}
            </p>
          )}

          {tagList.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {tagList.map((tag, i) => (
                <span
                  key={`${tag}-${i}`}
                  className="rounded-md bg-[#ebe6da] px-3 py-1.5 text-xs font-medium text-stone-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {ctaText && (
            <div className="pt-2">
              <a
                href={ctaHref || "#contact"}
                style={{ backgroundColor: ctaColor }}
                className="inline-flex items-center justify-center rounded-full px-6 py-3 text-xs font-semibold tracking-wide text-white shadow-xs transition hover:opacity-90"
              >
                {ctaText}
              </a>
            </div>
          )}
        </div>

        {/* Right 2x2 Bento Grid */}
        <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2 @4xl:col-span-7">
          {/* Card 1: Top-Left Cream Icon Card */}
          <div className="lb-bento-tile flex min-h-48 flex-col justify-between rounded-2xl bg-[#ebe6da] p-6 text-stone-800 @3xl:min-h-56">
            <svg
              viewBox="0 0 48 48"
              fill="none"
              stroke={accentColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-9"
            >
              <circle cx="16" cy="14" r="6" />
              <path d="M10 24h12l-2 10h-8z" />
              <path d="M31 12v22" />
              <path d="M27 16c0-2.5 8-2.5 8 0v8c0 2.5-8 2.5-8 0z" />
              <path d="M12 40h24" />
            </svg>
            <p className="max-w-[190px] text-sm leading-snug font-medium text-stone-800">
              {featureTitle}
            </p>
          </div>

          {/* Card 2: Top-Right Photo Tile */}
          <div className="lb-bento-tile min-h-48 overflow-hidden rounded-2xl bg-stone-200 @3xl:min-h-56">
            <img
              src={topRightImage || DEFAULT_TOP_RIGHT_IMG}
              alt={featureTitle || "Featured beauty treatment"}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Card 3: Bottom-Left Photo Tile */}
          <div className="lb-bento-tile min-h-56 overflow-hidden rounded-2xl bg-stone-200 @3xl:min-h-64">
            <img
              src={bottomLeftImage || DEFAULT_BOTTOM_LEFT_IMG}
              alt="Client care"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Card 4: Bottom-Right Dark Promo Card */}
          <div className="lb-bento-tile flex min-h-56 flex-col justify-between rounded-2xl bg-[#111111] p-6 text-white @3xl:min-h-64">
            <p className="max-w-[140px] text-base leading-snug font-medium text-stone-100">
              {promoLabel}
            </p>

            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif text-5xl leading-none font-normal tracking-tight text-white @3xl:text-6xl">
                  {promoHighlight}
                </span>
                {promoSuffix && (
                  <span className="text-xs font-bold tracking-wider text-stone-300 uppercase">
                    {promoSuffix}
                  </span>
                )}
              </div>
              {promoNote && (
                <p className="mt-3 max-w-[170px] text-xs leading-relaxed text-stone-400">
                  {promoNote}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
