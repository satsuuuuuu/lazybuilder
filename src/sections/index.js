import { HeroParallax } from "./HeroParallax";
import { HeroSplitSpotlight } from "./HeroSplitSpotlight";
import { AnimatedCardGrid } from "./AnimatedCardGrid";
import { ExpandableBars } from "./ExpandableBars";
import { ZoomCarousel } from "./ZoomCarousel";
import { SlowScrollCardsSection } from "./SlowScrollCardsSection";
import { OfferBentoSection } from "./OfferBentoSection";
import { ScrollArcGallery } from "./ScrollArcGallery";
import { MarqueeFooter } from "./MarqueeFooter";
import {
  SplitMediaSection,
  ImageCardsColumns,
  AsymmetricGallery,
  FourColumnCompactGrid,
  HorizontalMediaPairs,
} from "./WireframeSections";
import { NamaidoWhySection, NamaidoProductsShowcase } from "./NamaidoSections";

export const SECTION_CATEGORIES = ["Hero", "Sections", "Carousels", "Footers"];

export const SECTION_REGISTRY = {
  hero_parallax: {
    category: "Hero",
    label: "Hero Split Parallax",
    component: HeroParallax,
    defaultProps: {
      badge: "NEW RELEASE",
      title: "Build & Launch Sites Without Friction",
      subtitle: "Pick animated sections, swap text and images, and export a standalone website.",
      ctaText: "Get Started",
      ctaHref: "#features",
      bgColor: "#0f172a",
      bgImage: "",
      heroImage: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2031%3C%2Ftext%3E%3C%2Fsvg%3E",
      animation: { enabled: true, duration: 0.8, stagger: 0.12 },
    },
  },
  hero_spotlight: {
    category: "Hero",
    label: "Hero Centered Spotlight",
    component: HeroSplitSpotlight,
    defaultProps: {
      eyebrow: "FEATURED COLLECTION",
      title: "Crafted For Modern Digital Products",
      subtitle: "A clean centered spotlight hero with smooth scale-in typography and dual action triggers.",
      primaryText: "Start Building",
      primaryHref: "#features",
      secondaryText: "View Showcase",
      secondaryHref: "#carousel",
      bgColor: "#090d16",
      bgImage: "",
      animation: { enabled: true, duration: 0.85, stagger: 0.12 },
    },
  },

  /* 6 Wireframe Sections */
  split_media_left: {
    category: "Sections",
    label: "1. Left Image + Right Copy",
    component: SplitMediaSection,
    defaultProps: {
      eyebrow: "OVERVIEW",
      heading: "Engineered For Real-World Performance",
      body: "Pair crisp product photography with concise, high-impact specifications. Stacks cleanly on mobile and slides in on scroll.",
      ctaText: "Learn More",
      ctaHref: "#",
      image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2032%3C%2Ftext%3E%3C%2Fsvg%3E",
      bgColor: "#ffffff",
      bgImage: "",
      animation: { enabled: true, duration: 0.75, stagger: 0.12 },
    },
  },
  two_col_cards: {
    category: "Sections",
    label: "2. Two-Column Feature Cards",
    component: ImageCardsColumns,
    defaultProps: {
      heading: "Core Solutions",
      subheading: "Two-column balanced showcase with scroll-triggered upward reveal.",
      columns: 2,
      bgColor: "#f8fafc",
      bgImage: "",
      cards: [
        {
          id: "tc1",
          title: "Custom Molded Components",
          description: "Precision-cast parts engineered for high abrasion and impact resistance.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2033%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "tc2",
          title: "Industrial Rollers & Wheels",
          description: "Heavy-duty load-bearing surfaces built for continuous line operation.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2034%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
      ],
      animation: { enabled: true, duration: 0.7, stagger: 0.14 },
    },
  },
  asymmetric_gallery: {
    category: "Sections",
    label: "3. Asymmetric Mosaic Gallery",
    component: AsymmetricGallery,
    defaultProps: {
      heading: "Visual Showcase",
      subheading: "Tap any thumbnail on desktop or mobile to spotlight it in the main frame.",
      bgColor: "#ffffff",
      bgImage: "",
      topThumbImage: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2035%3C%2Ftext%3E%3C%2Fsvg%3E",
      bottomThumbImage: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2036%3C%2Ftext%3E%3C%2Fsvg%3E",
      mainFeatureImage: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2037%3C%2Ftext%3E%3C%2Fsvg%3E",
      caption: "Precision tooling and surface finish inspection.",
      animation: { enabled: true, duration: 0.75, stagger: 0.15 },
    },
  },
  three_col_cards: {
    category: "Sections",
    label: "4. Three-Column Feature Cards",
    component: ImageCardsColumns,
    defaultProps: {
      heading: "Three-Pillar Capabilities",
      subheading: "Three equal columns with image headers, copy, and mobile stacking.",
      columns: 3,
      bgColor: "#f8fafc",
      bgImage: "",
      cards: [
        {
          id: "th1",
          title: "Material Formulation",
          description: "Custom elastomer hardness tuned for impact and load cycles.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2038%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "th2",
          title: "Precision Machining",
          description: "Tight-tolerance finishing for shafts, bushings, and wear plates.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2039%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "th3",
          title: "Batch Quality Testing",
          description: "Verified durometer, tensile, and bonding checks before dispatch.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2040%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
      ],
      animation: { enabled: true, duration: 0.7, stagger: 0.14 },
    },
  },
  four_col_compact: {
    category: "Sections",
    label: "5. Four-Column Compact Grid",
    component: FourColumnCompactGrid,
    defaultProps: {
      heading: "Industries & Applications",
      bgColor: "#ffffff",
      bgImage: "",
      cards: [
        { id: "q1", title: "Automotive", image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2041%3C%2Ftext%3E%3C%2Fsvg%3E" },
        { id: "q2", title: "Logistics", image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2042%3C%2Ftext%3E%3C%2Fsvg%3E" },
        { id: "q3", title: "Packaging", image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2043%3C%2Ftext%3E%3C%2Fsvg%3E" },
        { id: "q4", title: "Heavy Plant", image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2044%3C%2Ftext%3E%3C%2Fsvg%3E" },
      ],
      animation: { enabled: true, duration: 0.65, stagger: 0.1 },
    },
  },
  two_col_horizontal_pairs: {
    category: "Sections",
    label: "6. Two-Column Media + Text Rows",
    component: HorizontalMediaPairs,
    defaultProps: {
      heading: "Key Advantages",
      bgColor: "#f8fafc",
      bgImage: "",
      cards: [
        {
          id: "hm1",
          title: "Superior Load Capacity",
          description: "Outperforms conventional rubber and plastics under continuous dynamic stress.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2045%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "hm2",
          title: "Custom Durometer Hardness",
          description: "Formulated from flexible elastomer grades to rigid structural polymers.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2046%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
      ],
      animation: { enabled: true, duration: 0.7, stagger: 0.15 },
    },
  },

  /* NAMAIDO Signature Sections */
  namaido_why: {
    category: "Sections",
    label: "NAMAIDO: Why Polyurethane?",
    component: NamaidoWhySection,
    defaultProps: {
      heading: "Why Polyurethane? Why Namaido?",
      subheading: "High-performance elastomeric solutions engineered for durability, impact resistance, and precision fit.",
      bgColor: "#0f172a",
      bgImage: "",
      cards: [
        {
          id: "nw1",
          title: "Extreme Abrasion Resistance",
          description: "Outlasts conventional rubber and plastics in high-wear rollers, liners, and seals.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2047%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "nw2",
          title: "Custom Cast & Metal Bonding",
          description: "Precision polyurethane-to-metal bonding tailored to your exact industrial drawings.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2048%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "nw3",
          title: "Chemical & Oil Resilience",
          description: "Maintains structural integrity across harsh industrial lubricants and solvents.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2049%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
      ],
      animation: { enabled: true, duration: 0.75, stagger: 0.14 },
    },
  },
  namaido_products: {
    category: "Sections",
    label: "NAMAIDO: QUARETHANE® Showcase",
    component: NamaidoProductsShowcase,
    defaultProps: {
      heading: "Products Showcase — QUARETHANE®",
      subheading: "Click any product to inspect technical specs and durometer capabilities.",
      bgColor: "#ffffff",
      bgImage: "",
      cards: [
        {
          id: "np1",
          title: "QUARETHANE® Heavy-Duty Rollers",
          description: "High-load industrial drive and idler rollers with zero-delamination core bonding.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2050%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "np2",
          title: "Custom Cast Pads & Bumpers",
          description: "Shock-absorbing wear pads, scraper blades, and vibration mounts.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2051%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "np3",
          title: "Precision Seals & Bushings",
          description: "CNC-finished and custom-molded elastomeric seals for hydraulic and mechanical assemblies.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2052%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
      ],
      animation: { enabled: true, duration: 0.7, stagger: 0.14 },
    },
  },
  animated_card_grid: {
    category: "Sections",
    label: "Hover Reveal Card Grid",
    component: AnimatedCardGrid,
    defaultProps: {
      heading: "Core Capabilities",
      subheading: "Scroll-triggered upward card cascade with hover & mobile center-viewport image reveal.",
      bgColor: "#ffffff",
      bgImage: "",
      cards: [
        {
          id: "c1",
          title: "Precision Engineering",
          description: "High-tolerance components built for demanding environments.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2053%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "c2",
          title: "Rapid Prototyping",
          description: "From CAD concept to tested production parts on accelerated timelines.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2054%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "c3",
          title: "Quality Assurance",
          description: "End-to-end inspection and material traceability on every batch.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2055%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
      ],
      animation: { enabled: true, duration: 0.7, stagger: 0.14 },
    },
  },
  expandable_bars: {
    category: "Sections",
    label: "Expandable Service Bars",
    component: ExpandableBars,
    defaultProps: {
      heading: "Services & Specifications",
      bgColor: "#f8fafc",
      bgImage: "",
      items: [
        { id: "b1", title: "Custom Fabrication", detail: "Tailored tooling, molding, and finishing specs built to order." },
        { id: "b2", title: "Bulk & OEM Supply", detail: "Scheduled production runs with consistent batch certification." },
        { id: "b3", title: "Technical Consultation", detail: "Material selection and lifecycle optimization support." },
      ],
      animation: { enabled: true, duration: 0.6, stagger: 0.1 },
    },
  },

    offer_bento: {
    category: "Sections",
    label: "Offer & 2x2 Bento Grid",
    component: OfferBentoSection,
    defaultProps: {
      badge: "• GET OFFER",
      headlineBefore: "Enjoy 20% off your first",
      headlineAccent: "beauty appointment",
      headlineAfter: "",
      accentColor: "#a85338",
      description: "Experience premium hair and beauty services at a special introductory price. Book your first appointment today and let our experts help you look and feel your best.",
      tags: "Valid for new clients only | Offer ends this month | Available on selected services",
      ctaText: "Contact Us",
      ctaHref: "#contact",
      ctaColor: "#a85338",
      featureTitle: "Premium hair care treatments",
      promoLabel: "Introductory rate",
      promoHighlight: "20%",
      promoSuffix: "OFF",
      promoNote: "One offer per new client, per studio",
      topRightImage: "",
      bottomLeftImage: "",
      bgColor: "#f5f2eb",
      bgImage: "",
      animation: { enabled: true, duration: 0.75, stagger: 0.1 },
    },
  },

  /* Carousels */
  zoom_carousel: {
    category: "Carousels",
    label: "Zoom Showcase Carousel",
    component: ZoomCarousel,
    defaultProps: {
      heading: "Showcase Carousel",
      subheading: "Interactive zooming carousel with smooth slide transitions and customizable slides.",
      bgColor: "#0f172a",
      bgImage: "",
      slides: [
        {
          id: "sl1",
          tag: "01 / FEATURED",
          title: "High-Performance Architecture",
          description: "Engineered for fluid motion, instant responsiveness, and modular reuse.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2056%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "sl2",
          tag: "02 / DESIGN",
          title: "Tactile Visual Depth",
          description: "Layered surfaces and smooth zoom transitions highlight every detail.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2057%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "sl3",
          tag: "03 / DEPLOYMENT",
          title: "Independent Production Export",
          description: "Bundle clean markup, styles, and motion into a standalone static site.",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2058%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
      ],
      animation: { enabled: true, duration: 0.65, stagger: 0.1 },
    },
  },

    scroll_arc_gallery: {
    category: "Carousels",
    label: "Scroll Arc Gallery & Stats",
    component: ScrollArcGallery,
    defaultProps: {
      headlineBefore: "Discover the",
      headlineAccent: "transformative power",
      headlineAfter: "of expert care — whether it’s your first visit or your weekly ritual.",
      accentColor: "#b45309",
      ctaText: "Contact Us",
      ctaHref: "#contact",
      bgColor: "#f5f2eb",
      bgImage: "",
      cards: [
        {
          id: "arc1",
          title: "Precision Styling",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%230f766e'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23115e59'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2059%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "arc2",
          title: "Silk Movement",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%234338ca'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%23312e81'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2060%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "arc3",
          title: "Botanical Wash",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231e293b'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%230f172a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2061%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "arc4",
          title: "Sculpted Finish",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%231d4ed8'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%231e3a8a'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2062%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
        {
          id: "arc5",
          title: "Gloss & Repair",
          image: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20width%3D'800'%20height%3D'600'%20viewBox%3D'0%200%20800%20600'%3E%3Cdefs%3E%3ClinearGradient%20id%3D'g'%20x1%3D'0'%20y1%3D'0'%20x2%3D'1'%20y2%3D'1'%3E%3Cstop%20offset%3D'0%25'%20stop-color%3D'%23b45309'%2F%3E%3Cstop%20offset%3D'100%25'%20stop-color%3D'%2378350f'%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D'800'%20height%3D'600'%20fill%3D'url(%23g)'%2F%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20font-family%3D'sans-serif'%20font-size%3D'26'%20font-weight%3D'700'%20fill%3D'%23ffffff'%3ESample%20Image%2063%3C%2Ftext%3E%3C%2Fsvg%3E",
        },
      ],
      stats: [
        { id: "st1", value: "12+", label: "Years of expert beauty care" },
        { id: "st2", value: "15k+", label: "Treatments delivered with love" },
        { id: "st3", value: "4.9★", label: "Average rating from our clients" },
      ],
      animation: { enabled: true, duration: 0.8, stagger: 0.1 },
    },
  },

  /* Footers */
  marquee_footer: {
    category: "Footers",
    label: "Dual-Marquee Footer",
    component: MarqueeFooter,
    defaultProps: {
      brandName: "LazyBuilder",
      tagline: "Built with self-contained animated sections.",
      marqueeTop: "DESIGN • ANIMATE • CUSTOMIZE • EXPORT • DEPLOY •",
      marqueeBottom: "INDEPENDENT CODE • ZERO LOCK-IN • TAILWIND V4 • GSAP MOTION •",
      bgColor: "#090d16",
      bgImage: "",
      copyright: "© 2026 All rights reserved.",
    },
  },
  slow_scroll_cards: {
    category: "Sections",
    label: "Slow Scroll Cards Grid",
    component: SlowScrollCardsSection,
    defaultProps: {
      badge: "• BRIDAL",
      headlineBefore: "Bridal beauty for your",
      headlineAccent: "most important day",
      headlineAfter: "",
      accentColor: "#a85338",
      bgColor: "#f5f2eb",
      bgImage: "",
      cards: [
        {
          id: "sc1",
          title: "Bridal Beauty",
          description: "Complete hair, makeup and skincare packages for your most important day.",
          linkText: "Learn more →",
          linkHref: "#contact",
          image: "",
        },
        {
          id: "sc2",
          title: "Facial Rituals",
          description: "Restorative facials using premium products that renew your skin and calm your mind.",
          linkText: "Learn more →",
          linkHref: "#contact",
          image: "",
        },
        {
          id: "sc3",
          title: "Hair & Styling",
          description: "Precision cuts, balayage and styling tailored to your face shape, lifestyle and taste.",
          linkText: "Learn more →",
          linkHref: "#contact",
          image: "",
        },
      ],
      animation: { enabled: true, duration: 1.1, stagger: 0.14 },
    },
  },
};
