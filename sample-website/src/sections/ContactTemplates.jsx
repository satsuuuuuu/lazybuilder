import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Briefcase, Camera, Globe, Share2 } from "lucide-react";

async function submitContactPayload(formState, web3formsConfig, fallbackMessage = "Thanks! Your message has been sent.") {
  const accessKey =
    web3formsConfig?.accessKey ||
    (typeof window !== "undefined" ? window.__LAZYBUILDER_CONFIG__?.web3forms?.accessKey : "") ||
    "";

  if (!accessKey) {
    return { ok: true, message: fallbackMessage };
  }

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject: web3formsConfig?.subjectPrefix || "New Contact Form Submission",
        ...formState,
      }),
    });
    const data = await res.json();
    if (data?.success) {
      return { ok: true, message: fallbackMessage };
    }
    return { ok: false, message: data?.message || "Could not send message. Please try again." };
  } catch {
    return { ok: false, message: "Network error while sending message." };
  }
}

export function ContactSplitCard(props = {}) {
  const p = {
    panelHeading: "Get in touch",
    visitTitle: "Visit us",
    visitSubtitle: "Come say hello at our office HQ.",
    visitAddress: "67 Wisteria Way Croydon South VIC 3136 AU",
    chatTitle: "Chat to us",
    chatSubtitle: "Our friendly team is here to help.",
    chatEmail: "hello@paysphere.com",
    callTitle: "Call us",
    callSubtitle: "Mon-Fri from 8am to 5pm",
    callPhone: "(+995) 555-55-55-55",
    socialTitle: "Social media",
    firstNamePlaceholder: "Randomfirst",
    lastNamePlaceholder: "Randomlast",
    companyPlaceholder: "RandomCompany",
    emailPlaceholder: "Random@gmail.com",
    phonePlaceholder: "(+995) 555-55-55-55",
    messagePlaceholder: "Tell us what we can help you with",
    consentLabel: "I'd like to receive more information about company, I understand and agree to the",
    policyLinkText: "Privacy Policy",
    policyLinkHref: "#privacy",
    submitText: "Send Message",
    bgColor: "#090a0d",
    ...props,
  };

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    company: "",
    email: "",
    phone: "",
    message: "",
    agreed: false,
  });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    const result = await submitContactPayload(form, p.web3forms);
    setSubmitting(false);
    setStatus(result);
    if (result.ok) {
      setForm({
        firstName: "",
        lastName: "",
        company: "",
        email: "",
        phone: "",
        message: "",
        agreed: false,
      });
    }
  };

  return (
    <section
      id="contact"
      data-lb-contact-section="true"
      style={{ backgroundColor: p.bgColor || "#090a0d" }}
      className="@container overflow-x-hidden px-4 py-12 text-white @md:px-10 @lg:px-12 @lg:py-20"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 @lg:grid-cols-12 @lg:gap-12">
        <div
          className="rounded-3xl p-6 text-white shadow-xl @md:p-8 @lg:col-span-5 @lg:p-9"
          style={{
            background: "linear-gradient(165deg, #4b8df8 0%, #73a9ff 55%, #adcaff 100%)",
          }}
        >
          <h2 className="text-2xl font-bold tracking-tight text-white">{p.panelHeading}</h2>

          <div className="mt-7 space-y-5 text-left @lg:mt-8 @lg:space-y-6">
            <div>
              <h3 className="text-base font-bold text-white">{p.visitTitle}</h3>
              <p className="mt-1 text-xs text-white/90">{p.visitSubtitle}</p>
              <p className="mt-1 break-words text-xs font-semibold text-white">{p.visitAddress}</p>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">{p.chatTitle}</h3>
              <p className="mt-1 text-xs text-white/90">{p.chatSubtitle}</p>
              <p className="mt-1 break-all text-xs font-semibold text-white">{p.chatEmail}</p>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">{p.callTitle}</h3>
              <p className="mt-1 text-xs text-white/90">{p.callSubtitle}</p>
              <p className="mt-1 text-xs font-semibold text-white">{p.callPhone}</p>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">{p.socialTitle}</h3>
              <div className="mt-2.5 flex items-center gap-3 text-white">
                <a href="#social-1" aria-label="Website" className="hover:opacity-80">
                  <Globe className="size-4" />
                </a>
                <a href="#social-2" aria-label="Portfolio" className="hover:opacity-80">
                  <Briefcase className="size-4" />
                </a>
                <a href="#social-3" aria-label="Gallery" className="hover:opacity-80">
                  <Camera className="size-4" />
                </a>
                <a href="#social-4" aria-label="Share" className="hover:opacity-80">
                  <Share2 className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="min-w-0 space-y-4 text-left @lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2">
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-semibold text-white/90">First Name</label>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder={p.firstNamePlaceholder}
                className="w-full rounded-lg border border-white/15 bg-[#111318] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#4b8df8] focus:outline-none"
              />
            </div>
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-semibold text-white/90">Last Name</label>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder={p.lastNamePlaceholder}
                className="w-full rounded-lg border border-white/15 bg-[#111318] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#4b8df8] focus:outline-none"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-semibold text-white/90">Company Name</label>
            <input
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder={p.companyPlaceholder}
              className="w-full rounded-lg border border-white/15 bg-[#111318] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#4b8df8] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-semibold text-white/90">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={p.emailPlaceholder}
              className="w-full rounded-lg border border-white/15 bg-[#111318] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#4b8df8] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-semibold text-white/90">Phone Number</label>
            <div className="flex overflow-hidden rounded-lg border border-white/15 bg-[#111318]">
              <div className="flex shrink-0 items-center gap-1.5 border-r border-white/15 px-3 text-xs text-white/80">
                <span>🌐</span>
                <span>▾</span>
              </div>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder={p.phonePlaceholder}
                className="min-w-0 w-full bg-transparent px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-semibold text-white/90">Message</label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder={p.messagePlaceholder}
              className="w-full rounded-lg border border-white/15 bg-[#111318] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#4b8df8] focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-white/80">
            <input
              type="checkbox"
              checked={form.agreed}
              onChange={(e) => setForm({ ...form, agreed: e.target.checked })}
              className="mt-0.5 size-4 shrink-0 rounded border-white/25 bg-[#111318]"
            />
            <span>
              {p.consentLabel}{" "}
              <a href={p.policyLinkHref || "#privacy"} className="text-[#4b8df8] underline">
                {p.policyLinkText}
              </a>
            </span>
          </label>

          {status && (
            <p className={`text-xs font-semibold ${status.ok ? "text-emerald-400" : "text-rose-400"}`}>
              {status.message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-lg bg-[#4b8df8] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#3b7be6] disabled:opacity-60"
          >
            {submitting ? "Sending..." : p.submitText}
          </button>
        </form>
      </div>
    </section>
  );
}

export function ContactInquiryForm(props = {}) {
  const p = {
    headlineLine1: "Love to hear from you,",
    headlineLine2: "Get in touch",
    emoji: "👋",
    namePlaceholder: "Edward Snowden",
    emailPlaceholder: "itanexmple@gmail.com",
    interestOptions: "Design & Branding, Web Development, Product UI/UX, Custom Engineering",
    budgetOptions: "Select your budget, Under $2k, $2k - $5k, $5k - $15k, $15k+",
    messagePlaceholder: "Let tell us know your project about",
    submitText: "Just Send",
    bgColor: "#ffffff",
    ...props,
  };

  const interests = String(p.interestOptions || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const budgets = String(p.budgetOptions || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const [form, setForm] = useState({
    name: "",
    email: "",
    interest: interests[0] || "Design & Branding",
    budget: budgets[0] || "Select your budget",
    message: "",
  });
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await submitContactPayload(form, p.web3forms);
    setStatus(res);
    if (res.ok) {
      setForm({
        name: "",
        email: "",
        interest: interests[0] || "Design & Branding",
        budget: budgets[0] || "Select your budget",
        message: "",
      });
    }
  };

  return (
    <section
      id="contact"
      data-lb-contact-section="true"
      style={{ backgroundColor: p.bgColor || "#ffffff" }}
      className="@container overflow-x-hidden px-5 py-12 text-neutral-900 @md:px-10 @lg:py-20"
    >
      <div className="mx-auto max-w-4xl text-left">
        <h2 className="text-3xl font-bold leading-tight tracking-tight text-neutral-950 @sm:text-4xl @lg:text-5xl">
          <span className="block">{p.headlineLine1}</span>
          <span className="mt-1 flex flex-wrap items-center gap-2.5">
            <span>{p.headlineLine2}</span>
            <span>{p.emoji}</span>
          </span>
        </h2>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5 @md:mt-10 @md:space-y-6">
          <div className="grid grid-cols-1 gap-5 @sm:grid-cols-2 @md:gap-6">
            <div className="min-w-0">
              <label className="mb-2 block text-xs font-semibold text-neutral-900">Your name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={p.namePlaceholder}
                className="w-full rounded-sm bg-neutral-100/90 px-4 py-3 text-sm font-medium text-neutral-900 placeholder:text-neutral-500 focus:bg-neutral-100 focus:outline-none"
              />
            </div>
            <div className="min-w-0">
              <label className="mb-2 block text-xs font-semibold text-neutral-900">Your email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder={p.emailPlaceholder}
                className="w-full rounded-sm border border-neutral-800 bg-white px-4 py-3 text-sm font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 @sm:grid-cols-2 @md:gap-6">
            <div className="min-w-0">
              <label className="mb-2 block text-xs font-semibold text-neutral-900">
                What you are interested
              </label>
              <select
                value={form.interest}
                onChange={(e) => setForm({ ...form, interest: e.target.value })}
                className="w-full rounded-sm bg-neutral-100/90 px-4 py-3 text-sm font-medium text-neutral-700 focus:outline-none"
              >
                {interests.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label className="mb-2 block text-xs font-semibold text-neutral-900">Project Budget</label>
              <select
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full rounded-sm bg-neutral-100/90 px-4 py-3 text-sm font-medium text-neutral-700 focus:outline-none"
              >
                {budgets.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="min-w-0">
            <label className="mb-2 block text-xs font-semibold text-neutral-900">Message</label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder={p.messagePlaceholder}
              className="w-full rounded-sm bg-neutral-100/90 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:bg-neutral-100 focus:outline-none"
            />
          </div>

          {status && (
            <p className={`text-xs font-semibold ${status.ok ? "text-emerald-700" : "text-rose-600"}`}>
              {status.message}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 bg-[#1a1a1a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-800 @sm:max-w-md"
          >
            <span>{p.submitText}</span>
            <ArrowUpRight className="size-4" />
          </button>
        </form>
      </div>
    </section>
  );
}

export function ContactEditorialSplit(props = {}) {
  const p = {
    brandLabel: "PHYSICA",
    heading: "Contact us",
    subtitle: "Get in touch and let us know how we can help",
    topicOptions: "General Inquiry, Partnership, Editorial, Support",
    newsletterText: "Please sign me up for the Physica newsletter",
    submitText: "Send Message",
    followLabel: "Follow Physica",
    copyrightText: "All Rights Reserved © 2026",
    artworkImage: "",
    bgColor: "#ffffff",
    accentColor: "#f0562f",
    ...props,
  };

  const topics = String(p.topicOptions || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: topics[0] || "General Inquiry",
    message: "",
    newsletter: false,
  });
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await submitContactPayload(form, p.web3forms);
    setStatus(res);
    if (res.ok) {
      setForm({
        name: "",
        email: "",
        topic: topics[0] || "General Inquiry",
        message: "",
        newsletter: false,
      });
    }
  };

  return (
    <section
      id="contact"
      data-lb-contact-section="true"
      className="@container overflow-x-hidden"
    >
      <div className="grid grid-cols-1 @lg:grid-cols-12">
        <div
          style={{ backgroundColor: p.bgColor || "#ffffff" }}
          className="flex min-w-0 flex-col justify-between px-5 py-10 text-left @md:px-10 @lg:col-span-6 @lg:px-14"
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wider text-neutral-700 uppercase">
              <span>{p.brandLabel}</span>
              <span className="text-neutral-400">Categories ▾</span>
            </div>

            <h2
              style={{ color: p.accentColor || "#f0562f" }}
              className="mt-8 text-3xl font-extrabold tracking-tight @sm:text-4xl @lg:mt-10"
            >
              {p.heading}
            </h2>
            <p className="mt-2 text-xs text-neutral-500">{p.subtitle}</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid grid-cols-1 gap-5 @sm:grid-cols-2">
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Name"
                  className="w-full border-b border-neutral-300 bg-transparent py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-800 focus:outline-none"
                />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="E-mail"
                  className="w-full border-b border-neutral-300 bg-transparent py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-800 focus:outline-none"
                />
              </div>

              <select
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="w-full border-b border-neutral-300 bg-transparent py-2 text-xs text-neutral-500 focus:border-neutral-800 focus:outline-none"
              >
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Your message"
                className="w-full border-b border-neutral-300 bg-transparent py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-800 focus:outline-none"
              />

              <label className="flex items-start gap-2 text-[11px] leading-relaxed text-neutral-500">
                <input
                  type="checkbox"
                  checked={form.newsletter}
                  onChange={(e) => setForm({ ...form, newsletter: e.target.checked })}
                  className="mt-0.5 size-3.5 shrink-0 border-neutral-300"
                />
                <span>{p.newsletterText}</span>
              </label>

              {status && (
                <p className={`text-xs font-semibold ${status.ok ? "text-emerald-700" : "text-rose-600"}`}>
                  {status.message}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  style={{ backgroundColor: p.accentColor || "#f0562f" }}
                  className="inline-flex items-center gap-3 px-5 py-3 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <span>{p.submitText}</span>
                  <span>→</span>
                </button>

                <div className="text-left @sm:text-right">
                  <p className="text-[10px] text-neutral-400">{p.followLabel}</p>
                  <div className="mt-1.5 flex items-center gap-2 @sm:justify-end">
                    <span
                      style={{ backgroundColor: p.accentColor || "#f0562f" }}
                      className="inline-flex size-6 items-center justify-center rounded-full text-white"
                    >
                      <Share2 className="size-3" />
                    </span>
                    <span
                      style={{ backgroundColor: p.accentColor || "#f0562f" }}
                      className="inline-flex size-6 items-center justify-center rounded-full text-white"
                    >
                      <Globe className="size-3" />
                    </span>
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4 text-[10px] text-neutral-400">
            <span>{p.copyrightText}</span>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#contact" className="hover:text-neutral-700">
                Contact Us
              </a>
              <a href="#terms" className="hover:text-neutral-700">
                Terms & Conditions
              </a>
              <a href="#privacy" className="hover:text-neutral-700">
                Privacy Policy
              </a>
            </div>
          </div>
        </div>

        <div className="relative min-h-[300px] bg-[#f7d6dc] @lg:col-span-6 @lg:min-h-[380px]">
          {p.artworkImage ? (
            <img
              src={p.artworkImage}
              alt={p.heading}
              className="h-full max-h-[680px] w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[300px] flex-col justify-between p-6 @lg:min-h-[380px] @lg:p-8">
              <div className="flex justify-end text-xs font-semibold text-neutral-800">
                <span>More Issues</span>
              </div>
              <div className="mx-auto my-auto flex max-w-xs flex-col items-center rounded-2xl border border-neutral-900/10 bg-white/60 p-5 text-center backdrop-blur-xs @lg:p-6">
                <div className="h-32 w-6 rotate-12 rounded-sm bg-amber-300 shadow-md @lg:h-44 @lg:w-7" />
                <p className="mt-4 text-xs font-bold tracking-wide text-neutral-900 uppercase">
                  Editorial Illustration Slot
                </p>
                <p className="mt-1 text-[11px] text-neutral-600">
                  Upload or paste a custom artwork image in the section settings.
                </p>
              </div>
              <div />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function ContactTestimonialSplit(props = {}) {
  const p = {
    heading: "We're here to help",
    submitText: "Send message",
    partnerName: "Arctiq",
    bgColor: "#060807",
    accentColor: "#9ee7cf",
    testimonials: [
      {
        quote: "“Arctic cut project delays by 30% and transformed our global team communication, saving us hours every week.”",
        brand: "eBay",
      },
      {
        quote: "“Response times dropped from days to minutes while keeping every client handoff crystal clear.”",
        brand: "Linearity",
      },
    ],
    ...props,
  };

  const slides = Array.isArray(p.testimonials) && p.testimonials.length > 0 ? p.testimonials : [];
  const [slideIdx, setSlideIdx] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState(null);

  const activeSlide = slides[slideIdx % Math.max(1, slides.length)] || {
    quote: "",
    brand: "",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await submitContactPayload(form, p.web3forms);
    setStatus(res);
    if (res.ok) setForm({ name: "", email: "", message: "" });
  };

  return (
    <section
      id="contact"
      data-lb-contact-section="true"
      style={{
        backgroundColor: p.bgColor || "#060807",
        backgroundImage: `radial-gradient(circle at 92% 95%, ${p.accentColor || "#9ee7cf"}33 0%, transparent 45%)`,
      }}
      className="@container overflow-x-hidden px-5 py-12 text-white @md:px-12 @lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          style={{ color: p.accentColor || "#9ee7cf" }}
          className="text-left text-3xl font-bold tracking-tight @sm:text-4xl @lg:text-5xl"
        >
          {p.heading}
        </h2>

        <div className="mt-8 grid grid-cols-1 items-start gap-8 @lg:mt-10 @lg:grid-cols-12 @lg:gap-12">
          <form onSubmit={handleSubmit} className="min-w-0 space-y-5 text-left @lg:col-span-6">
            <div>
              <label className="mb-2 block text-xs font-semibold text-white">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. John Smith"
                className="w-full rounded-lg border border-white/10 bg-[#111413] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#9ee7cf] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-white">Email address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="e.g. example@gmail.com"
                className="w-full rounded-lg border border-white/10 bg-[#111413] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#9ee7cf] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-white">Message</label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Let us know how we can help"
                className="w-full rounded-lg border border-white/10 bg-[#111413] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#9ee7cf] focus:outline-none"
              />
            </div>

            {status && (
              <p className={`text-xs font-semibold ${status.ok ? "text-emerald-400" : "text-rose-400"}`}>
                {status.message}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-white px-6 py-3 text-xs font-semibold text-neutral-950 transition hover:bg-neutral-200 @sm:w-auto @sm:py-2.5"
            >
              {p.submitText}
            </button>
          </form>

          <div className="flex min-h-[260px] min-w-0 flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1110]/90 p-6 text-left @lg:col-span-6 @lg:min-h-[340px] @lg:p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-lg font-bold text-white">
                <span className="inline-block size-3.5 rounded-xs bg-white" />
                <span>{p.partnerName}</span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + Math.max(1, slides.length)) % Math.max(1, slides.length))
                  }
                  className="inline-flex size-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
                >
                  <ArrowLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % Math.max(1, slides.length))}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
                >
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-10 space-y-4 @lg:mt-16 @lg:space-y-5">
              <p className="text-base leading-relaxed font-medium text-neutral-300 @lg:text-lg">
                {activeSlide.quote}
              </p>
              <div className="text-xl font-extrabold tracking-tight">
                <span className="text-[#e53238]">e</span>
                <span className="text-[#0064d2]">b</span>
                <span className="text-[#f5af02]">a</span>
                <span className="text-[#86b817]">y</span>
                {activeSlide.brand && activeSlide.brand !== "eBay" ? (
                  <span className="ml-2 text-xs font-semibold text-neutral-400">
                    {activeSlide.brand}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactBrutalistSplit(props = {}) {
  const p = {
    headlineLine1: "Let's get",
    headlineLine2: "in touch",
    subHeadingLine1: "Don't be afraid to",
    subHeadingLine2: "say hello with us!",
    phoneLabel: "Phone",
    phoneValue: "+(2) 578-365-379",
    emailLabel: "Email",
    emailValue: "hello@slabs.com",
    officeLabel: "Office",
    officeAddress: "230 Norman Street New York,\nQC (USA) H8R 1A1",
    mapLinkText: "See on Google Map",
    mapLinkHref: "https://maps.google.com",
    noteText: "Great! We're excited to hear from you and let's start something special togerter. call us for any inquery.",
    formTitle: "Contact",
    interestPrompt: "Tell us about your interested in",
    submitText: "Send to us",
    accentColor: "#d9ff00",
    formBgColor: "#111111",
    ...props,
  };

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    interestNote: "",
  });
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await submitContactPayload(form, p.web3forms);
    setStatus(res);
    if (res.ok) setForm({ name: "", email: "", phone: "", subject: "", interestNote: "" });
  };

  return (
    <section
      id="contact"
      data-lb-contact-section="true"
      className="@container overflow-x-hidden bg-white text-neutral-950"
    >
      <div className="grid grid-cols-1 @lg:grid-cols-12">
        <div className="flex min-w-0 flex-col justify-between px-5 py-10 text-left @md:px-10 @lg:col-span-6 @lg:px-14 @lg:py-12">
          <div>
            <h2 className="text-4xl font-extrabold leading-[1.04] tracking-tight @sm:text-5xl @lg:text-6xl">
              <span className="block">{p.headlineLine1}</span>
              <span className="block">{p.headlineLine2}</span>
            </h2>

            <p className="mt-7 text-lg font-bold leading-snug text-neutral-900 @lg:mt-10 @lg:text-xl">
              <span className="block">{p.subHeadingLine1}</span>
              <span className="block">{p.subHeadingLine2}</span>
            </p>
          </div>

          <div className="mt-8 space-y-5 @lg:mt-12 @lg:space-y-6">
            <div>
              <p className="text-xs text-neutral-400">{p.phoneLabel}</p>
              <p className="mt-1 text-base font-bold text-neutral-950">{p.phoneValue}</p>
            </div>

            <div>
              <p className="text-xs text-neutral-400">{p.emailLabel}</p>
              <p className="mt-1 break-all text-base font-bold text-neutral-950">{p.emailValue}</p>
            </div>

            <div>
              <p className="text-xs text-neutral-400">{p.officeLabel}</p>
              <p className="mt-1 whitespace-pre-line text-base font-bold leading-snug text-neutral-950">
                {p.officeAddress}
              </p>
              <a
                href={p.mapLinkHref || "#"}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 border-b border-neutral-900 pb-0.5 text-xs font-semibold text-neutral-900"
              >
                <span>{p.mapLinkText}</span>
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between @lg:col-span-6">
          <div className="flex flex-col items-start gap-3 px-5 py-6 @sm:flex-row @sm:items-center @sm:gap-4 @md:px-10 @lg:px-8 @lg:py-10">
            <div className="flex shrink-0 items-center">
              <span className="h-[1.5px] w-16 bg-neutral-900 @sm:w-28" />
              <span className="text-sm font-bold text-neutral-900">▸</span>
            </div>
            <p className="text-left text-xs leading-relaxed text-neutral-500 @sm:max-w-xs">
              {p.noteText}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{ backgroundColor: p.formBgColor || "#111111" }}
            className="space-y-5 px-5 py-9 text-left text-white @md:px-10 @lg:space-y-6 @lg:px-12 @lg:py-10"
          >
            <h3 className="text-xl font-bold text-white">{p.formTitle}</h3>

            <div className="grid grid-cols-1 gap-5 @sm:grid-cols-2 @lg:gap-6">
              <div className="min-w-0">
                <label className="block text-xs text-white/75">Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-2 w-full border-b border-white/25 bg-transparent pb-2 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs text-white/75">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-2 w-full border-b border-white/25 bg-transparent pb-2 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 @sm:grid-cols-2 @lg:gap-6">
              <div className="min-w-0">
                <label className="block text-xs text-white/75">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="mt-2 w-full border-b border-white/25 bg-transparent pb-2 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs text-white/75">Subject</label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="mt-2 w-full border-b border-white/25 bg-transparent pb-2 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>
            </div>

            <div className="min-w-0">
              <label className="block text-xs text-white/75">{p.interestPrompt}</label>
              <input
                type="text"
                value={form.interestNote}
                onChange={(e) => setForm({ ...form, interestNote: e.target.value })}
                className="mt-3 w-full border-b border-white/25 bg-transparent pb-2 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>

            {status && (
              <p className={`text-xs font-semibold ${status.ok ? "text-emerald-400" : "text-rose-400"}`}>
                {status.message}
              </p>
            )}

            <button
              type="submit"
              style={{ backgroundColor: p.accentColor || "#d9ff00" }}
              className="w-full py-3.5 text-xs font-bold text-neutral-950 transition hover:opacity-90"
            >
              {p.submitText}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
