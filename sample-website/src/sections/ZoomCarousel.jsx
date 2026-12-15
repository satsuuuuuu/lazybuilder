import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

gsap.registerPlugin(useGSAP);

export function ZoomCarousel({
  heading = "Showcase Carousel",
  subheading = "Interactive zooming carousel with smooth slide transitions and customizable slides.",
  bgColor = "#0f172a",
  bgImage = "",
  slides = [
    {
      id: "sl1",
      tag: "01 / FEATURED",
      title: "High-Performance Architecture",
      description: "Engineered for fluid motion, instant responsiveness, and modular reuse.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2028%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "sl2",
      tag: "02 / DESIGN",
      title: "Tactile Visual Depth",
      description: "Layered surfaces and smooth zoom transitions highlight every detail.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2029%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
    {
      id: "sl3",
      tag: "03 / DEPLOYMENT",
      title: "Independent Production Export",
      description: "Bundle clean markup, styles, and motion into a standalone static site.",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2030%3C%2Ftext%3E%3C%2Fsvg%3E",
    },
  ],
  animation = { enabled: true, duration: 0.65, stagger: 0.1 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = slides.length ? activeIdx % slides.length : 0;
  const current = slides[safeIdx] || slides[0];

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.fromTo(
        ".lb-carousel-stage",
        { scale: 0.95, opacity: 0.4 },
        {
          scale: 1,
          opacity: 1,
          duration: Number(animation.duration) || 0.65,
          ease: "power3.out",
          clearProps: "all",
        }
      );
    },
    { scope, dependencies: [safeIdx, replayKey, animation?.enabled, animation?.duration] }
  );

  const prevSlide = () => setActiveIdx((i) => (i - 1 + slides.length) % slides.length);
  const nextSlide = () => setActiveIdx((i) => (i + 1) % slides.length);

  return (
    <section
      id="carousel"
      ref={scope}
      style={{
        backgroundColor: bgColor,
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
      }}
      className="relative bg-cover bg-center py-20 text-white @sm:py-24"
    >
      {bgImage && <div className="absolute inset-0 bg-slate-950/75" />}
      <div className="relative mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-4 @sm:flex-row @sm:items-end">
          <div>
            <h2 className="font-display wrap-break-word text-3xl font-bold tracking-tight @sm:text-4xl">{heading}</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300 @sm:text-base">{subheading}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={prevSlide}
              className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-white transition hover:bg-brand-600"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={nextSlide}
              className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-white transition hover:bg-brand-600"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>

        {current && (
          <div
            data-carousel-slides={JSON.stringify(slides)}
            className="lb-carousel-stage group relative mt-10 overflow-hidden rounded-3xl border border-white/15 bg-slate-900 shadow-2xl"
          >
            <div className="relative aspect-16/9 max-h-[460px] w-full overflow-hidden">
              <img
                data-carousel-img
                src={current.image}
                alt={current.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <div className="absolute right-0 bottom-0 left-0 p-6 @sm:p-10">
                <span
                  data-carousel-tag
                  className="inline-block rounded-full bg-brand-600/90 px-3 py-1 text-xs font-bold tracking-wider uppercase"
                >
                  {current.tag}
                </span>
                <h3 data-carousel-title className="font-display wrap-break-word mt-3 text-2xl font-bold @sm:text-4xl">
                  {current.title}
                </h3>
                <p data-carousel-desc className="mt-2 max-w-2xl text-sm text-slate-200 @sm:text-base">
                  {current.description}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 flex justify-center gap-2">
          {slides.map((sl, idx) => (
            <button
              key={sl.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setActiveIdx(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === safeIdx ? "w-8 bg-brand-500" : "w-2 bg-white/30 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}



