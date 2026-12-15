import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ChevronDown } from "lucide-react";

gsap.registerPlugin(useGSAP);

export function ExpandableBars({
  heading = "Services & Specifications",
  bgColor = "#f8fafc",
  bgImage = "",
  items = [
    { id: "b1", title: "Custom Fabrication", detail: "Tailored tooling, molding, and finishing specs built to order." },
    { id: "b2", title: "Bulk & OEM Supply", detail: "Scheduled production runs with consistent batch certification." },
    { id: "b3", title: "Technical Consultation", detail: "Material selection and lifecycle optimization support." },
  ],
  animation = { enabled: true, duration: 0.6, stagger: 0.1 },
  replayKey = 0,
}) {
  const scope = useRef(null);
  const [openId, setOpenId] = useState(items[0]?.id || null);

  useGSAP(
    () => {
      if (!animation?.enabled) return;
      gsap.from(".lb-bar-row", {
        x: -24,
        opacity: 0,
        duration: Number(animation.duration) || 0.6,
        stagger: Number(animation.stagger) || 0.1,
        ease: "power2.out",
        clearProps: "all",
      });
    },
    { scope, dependencies: [replayKey, items.length, animation?.enabled] }
  );

  return (
    <section
      ref={scope}
      style={{ backgroundColor: bgColor, backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
      className="bg-cover bg-center py-20"
    >
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="font-display wrap-break-word text-center text-3xl font-bold text-slate-900">{heading}</h2>
        <div className="mt-10 space-y-3">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="lb-bar-row overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-sm"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left font-semibold text-slate-900"
                >
                  <span>{item.title}</span>
                  <ChevronDown
                    className={`size-5 text-slate-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}



