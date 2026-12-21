"use client";

import type { CSSProperties, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Camera,
  Check,
  Clock,
  Copy,
  Factory,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Warehouse,
} from "lucide-react";
import "@/lib/farminix/contact.css";
import { customerApi } from "@/lib/farminix/customerApi";
import {
  MANUFACTURER_DATA,
  REACH_OUT_PAGE_DATA,
  WHATSAPP_URL,
} from "@/lib/farminix/data";
import { buildWhatsappUrl } from "@/lib/farminix/utils";
import { useStore } from "./StoreContext";

interface TopicOption {
  value: string;
  short: string;
  hint: string;
  fields: "order" | "bulk" | "product" | "retail" | "press" | "none";
  apiKind: "query" | "complaint" | "compliance";
}

const TOPICS: TopicOption[] = [
  {
    value: "Order help",
    short: "Orders",
    hint: "Order number, what happened, and what would make it right.",
    fields: "order",
    apiKind: "complaint",
  },
  {
    value: "Bulk & Wholesale",
    short: "Bulk",
    hint: "What you cook, which rice or spices you need, and monthly quantity.",
    fields: "bulk",
    apiKind: "query",
  },
  {
    value: "Product question",
    short: "Product",
    hint: "Ask away: sourcing, Sortex cleaning, shelf life, or cooking ratio.",
    fields: "product",
    apiKind: "query",
  },
  {
    value: "Retail & Distribution",
    short: "Retail",
    hint: "Store or distributor name, city, and the packs you want to stock.",
    fields: "retail",
    apiKind: "query",
  },
  {
    value: "Press & Partnerships",
    short: "Press",
    hint: "Who you are and what you have in mind.",
    fields: "press",
    apiKind: "query",
  },
  {
    value: "Something else",
    short: "Other",
    hint: "Tell us what is on your mind — a real person reads every note.",
    fields: "none",
    apiKind: "query",
  },
];

const USP_ITEMS = [
  "Real people reply",
  "Sortex cleaned in Guntur",
  "26 Kg moisture-lock bags",
  "Zero synthetic polish",
  "Direct from mill",
];

const DESKS = [
  {
    tag: "Customers",
    title: "Orders & returns",
    desc: "Delivery status, damaged bag, or anything missing from your order.",
    color: "#4f1891",
    tagBg: "#ffd17a",
    topic: "Order help",
    image: "/sites/farminix/cutout-rice.webp",
  },
  {
    tag: "Kitchens",
    title: "Bulk & Wholesale",
    desc: "Restaurants, caterers, hostels, cloud kitchens, and big-sack orders.",
    color: "#7544cc",
    tagBg: "#c9b8f2",
    topic: "Bulk & Wholesale",
    image: "/sites/farminix/cutout-dal.webp",
  },
  {
    tag: "Stores",
    title: "Retail & trade",
    desc: "Stock Farminix on your shelves, or distribute in your district.",
    color: "#2fb89c",
    tagBg: "#79ddc8",
    topic: "Retail & Distribution",
    image: "/sites/farminix/cutout-whole-spices.webp",
  },
  {
    tag: "Media",
    title: "Press & partnerships",
    desc: "Features, farm visits, collaborations, and brand partnerships.",
    color: "#2f9fd6",
    tagBg: "#53cafd",
    topic: "Press & Partnerships",
    image: "/sites/farminix/cutout-dry-fruits.webp",
  },
];

const BUY_TABS_FACTORY = (millName: string) => [
  {
    id: "delivery",
    label: "Delivery",
    pills: [
      {
        mark: "10K",
        color: "#4f1891",
        title: "Guntur City (10 km)",
        sub: "Free delivery from Gorantla",
        href: "/products",
      },
      {
        mark: "WA",
        color: "#1e8a4c",
        title: "Order on WhatsApp",
        sub: "Fastest local coordination",
        href: WHATSAPP_URL,
        external: true,
      },
      {
        mark: "26K",
        color: "#138a44",
        title: "Family Choice 26 Kg",
        sub: "Moisture-lock mill bag",
        href: "/product/farminix-family-choice-rice",
      },
      {
        mark: "OFF",
        color: "#233f8f",
        title: "Code FARM10",
        sub: "10% off orders above ₹500",
        href: "/offers",
      },
    ],
  },
  {
    id: "online",
    label: "Online",
    pills: [
      {
        mark: "FX",
        color: "#4f1891",
        title: "Farminix Store",
        sub: "Freshest direct mill stock",
        href: "/products",
      },
      {
        mark: "TRK",
        color: "#141210",
        title: "Track Orders",
        sub: "Check your order history",
        href: "/orders",
      },
      {
        mark: "SUP",
        color: "#2f9fd6",
        title: "Enquiry Desk",
        sub: "Bulk & custom quotes",
        href: "#write",
      },
    ],
  },
  {
    id: "locations",
    label: "Locations",
    pills: [
      {
        mark: "MIL",
        color: "#4f1891",
        title: "Manufacturing Unit",
        sub: millName,
        href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(millName + " Sattenapalli")}`,
        external: true,
      },
      {
        mark: "HQ",
        color: "#233f8f",
        title: "Corporate Office",
        sub: "Gorantla, Guntur – 522034",
        href: "https://www.google.com/maps/search/?api=1&query=Farminix+Private+Limited+Gorantla+Guntur",
        external: true,
      },
      {
        mark: "WHO",
        color: "#1e8a4c",
        title: "Stocking Enquiries",
        sub: "Ask our trade desk",
        href: "#write",
      },
    ],
  },
];

const MAP_HUB = { name: "Guntur", lat: 16.3067, lon: 80.4365 };

const MAP_CITIES: Array<[string, number, number]> = [
  ["Hyderabad", 17.39, 78.49],
  ["Warangal", 17.97, 79.59],
  ["Visakhapatnam", 17.69, 83.22],
  ["Chennai", 13.08, 80.27],
  ["Bengaluru", 12.97, 77.59],
  ["Kochi", 9.93, 76.27],
  ["Mumbai", 19.08, 72.88],
  ["Pune", 18.52, 73.86],
  ["Ahmedabad", 23.02, 72.57],
  ["Delhi", 28.61, 77.21],
  ["Jaipur", 26.91, 75.79],
  ["Kolkata", 22.57, 88.36],
  ["Bhubaneswar", 20.3, 85.82],
];

const FAQS = [
  {
    q: "Where is my order?",
    a: "Sign in to your Order History page to check your latest status anytime. For orders within Guntur (10 km), WhatsApp us your order ID for the quickest live delivery update.",
  },
  {
    q: "Do you offer free delivery in Guntur?",
    a: "Yes — orders delivered within 10 km of our Gorantla, Guntur warehouse qualify for free doorstep delivery. Any applicable charges outside this radius are shown clearly at checkout.",
  },
  {
    q: "My bag arrived damaged. What should I do?",
    a: "Share a photo of the outer bag along with your order number on WhatsApp or via the form above. Our team will inspect and coordinate a prompt resolution.",
  },
  {
    q: "Do you offer bulk or wholesale pricing?",
    a: "Yes. Select Bulk & Wholesale in the enquiry form, drag the slider to your approximate monthly quantity, and share your city so our team can prepare a custom quote.",
  },
  {
    q: "Where is Farminix rice milled and packed?",
    a: "Our Family Choice Rice is milled by WALLABBH RICE INDUSTRIES in Sattenapalli, Palanadu District, Andhra Pradesh, optically Sortex cleaned, and packed in 26 Kg moisture-lock bags.",
  },
  {
    q: "How can I stock Farminix in my store?",
    a: "Choose Retail & Distribution in the form with your store name and city, or email info@farminix.in. Our trade desk will reach back with pack details and supply options.",
  },
];

function createRequestUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function clamp(v: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeIO(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(ca[0] + (cb[0] - ca[0]) * t)}, ${Math.round(
    ca[1] + (cb[1] - ca[1]) * t
  )}, ${Math.round(ca[2] + (cb[2] - ca[2]) * t)})`;
}

function projectIndia(lat: number, lon: number): [number, number] {
  return [
    50 + ((lon - 70.5) / (93 - 70.5)) * 480,
    30 + ((30.5 - lat) / (30.5 - 8.8)) * 450,
  ];
}

function SplitText({
  text,
  accent,
  active,
}: {
  text: string;
  accent?: string;
  active: boolean;
}) {
  const words = text.split(" ");
  const accentWords = accent ? accent.split(" ") : [];
  return (
    <span className={`zc-split${active ? " in" : ""}`}>
      {words.map((w, i) => (
        <span key={`w-${i}`}>
          <span className="zc-m">
            <span className="zc-mi" style={{ "--i": i } as CSSProperties}>
              {w}
            </span>
          </span>{" "}
        </span>
      ))}
      {accentWords.map((w, i) => (
        <em key={`a-${i}`}>
          <span className="zc-m">
            <span
              className="zc-mi"
              style={{ "--i": words.length + i } as CSSProperties}
            >
              {w}
            </span>
          </span>
          {i < accentWords.length - 1 ? " " : ""}
        </em>
      ))}
    </span>
  );
}

export function ReachOutView() {
  const { allProducts, siteConfig } = useStore();
  const reachOutCfg = siteConfig.reachOutPage;
  const mCfg = siteConfig.manufacturerPage;
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroSceneRef = useRef<HTMLElement>(null);
  const desksRef = useRef<HTMLElement>(null);
  const desksTrackRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLElement>(null);
  const visitPhotoRef = useRef<HTMLDivElement>(null);
  const mapCardRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabInkRef = useRef<HTMLSpanElement>(null);
  const edgeARef = useRef<SVGLineElement>(null);
  const teethARef = useRef<SVGLineElement>(null);
  const edgeBRef = useRef<SVGLineElement>(null);
  const teethBRef = useRef<SVGLineElement>(null);
  const closedRailRef = useRef<SVGLineElement>(null);
  const closedTeethRef = useRef<SVGLineElement>(null);
  const closedHiRef = useRef<SVGLineElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const mapSvgRef = useRef<SVGSVGElement>(null);

  const [loaded, setLoaded] = useState(false);
  const [deskOpen, setDeskOpen] = useState<boolean | null>(null);
  const [deskStatusLabel, setDeskStatusLabel] = useState("Mon–Sat, 10am–7pm IST");
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef<number>(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mapInView, setMapInView] = useState(false);
  const [statsInView, setStatsInView] = useState(false);
  const [bagCount, setBagCount] = useState(0);
  const [radiusCount, setRadiusCount] = useState(0);

  // Form state
  const [topic, setTopic] = useState<string>(TOPICS[0].value);
  const [bizType, setBizType] = useState("Restaurant");
  const [volumeKg, setVolumeKg] = useState(50);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    orderNumber: "",
    city: "",
    product: "Farminix Family Choice Rice",
    storeName: "",
    company: "",
    message: "",
    waUpdates: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shaking, setShaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [ticketRef, setTicketRef] = useState("");
  const [requestId, setRequestId] = useState(() => createRequestUuid());

  const phone = mCfg.contactPhone || MANUFACTURER_DATA.contactPhone || "+91 7989743595";
  const email = mCfg.contactEmail || MANUFACTURER_DATA.contactEmail || "info@farminix.in";
  const supportHoursLabel =
    mCfg.supportHours || MANUFACTURER_DATA.supportHours || "Mon–Sat, 10am–7pm IST";
  const waHref =
    buildWhatsappUrl(
      phone,
      siteConfig.footer.whatsappMessage ||
        "Hi Farminix! I have a question about your products."
    ) ||
    WHATSAPP_URL ||
    `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(
      "Hi Farminix! I have a question about your products."
    )}`;
  const waPhotoHref = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    "Hi Farminix! Sharing a photo of my pack. Order number: "
  )}`;
  const waVisitHref = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    "Hi Farminix! We would like to visit your Guntur unit. Preferred date: "
  )}`;

  const activeTopicObj = useMemo(
    () => TOPICS.find((t) => t.value === topic) || TOPICS[0],
    [topic]
  );

  const productOptions = useMemo(() => {
    const list = allProducts.filter((p) => p.enabled).map((p) => p.name);
    return list.length > 0
      ? ["Not sure / general", ...list]
      : ["Not sure / general", "Farminix Family Choice Rice", "Red Chilly Powder"];
  }, [allProducts]);

  // Mark page loaded for hero pop animations
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setLoaded(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Live IST desk open status (Mon–Sat, 10am–7pm IST)
  useEffect(() => {
    const now = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
    const day = now.getDay();
    const hour = now.getHours() + now.getMinutes() / 60;
    const isOpen = day >= 1 && day <= 6 && hour >= 10 && hour < 19;
    const raf = window.requestAnimationFrame(() => {
      setDeskOpen(isOpen);
      setDeskStatusLabel(
        isOpen
          ? "Desk open now · WhatsApp replies fastest"
          : `Desk closed · back ${day >= 1 && day <= 6 && hour < 10 ? "today" : "next working day"} at 10am IST`
      );
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Reveal observer for .zc-rise & .zc-split elements below the hero
  useEffect(() => {
    const root = pageRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const els = root.querySelectorAll<HTMLElement>("[data-zc-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Scroll-driven Zipper Hero + Horizontal Color-Shifting Desks + Visit Photo Parallax + Closing Packs
  useEffect(() => {
    const page = pageRef.current;
    const stage = stageRef.current;
    const heroScene = heroSceneRef.current;
    const desks = desksRef.current;
    const track = desksTrackRef.current;
    const closing = closingRef.current;
    const visitPhoto = visitPhotoRef.current;
    if (!page || !stage || !heroScene) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const deskColors = ["#4f1891", ...DESKS.map((d) => d.color), "#141210"];
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let maxDX = 0;
    let zyFrac = 0.86;
    let heroTop = 0;
    let heroH = 1;
    let desksTop = 0;
    let desksH = 1;
    let closingTop = 0;
    let closingH = 1;
    let ticking = false;

    const setLine = (
      el: SVGLineElement | null,
      x1: number,
      y1: number,
      x2: number,
      y2: number
    ) => {
      if (!el) return;
      el.setAttribute("x1", String(x1));
      el.setAttribute("y1", String(y1));
      el.setAttribute("x2", String(x2));
      el.setAttribute("y2", String(y2));
    };

    const measure = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const headerEl = document.querySelector<HTMLElement>(".fsih-sticky-wrap");
      const headH = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 74;
      page.style.setProperty("--zc-sticky-top", `${headH}px`);
      zyFrac = vw >= 1024 ? 0.82 : 0.82;

      if (desks && track) {
        if (vw >= 760) {
          maxDX = Math.max(0, track.scrollWidth - vw);
          desks.style.height = `${vh + maxDX}px`;
        } else {
          maxDX = 0;
          desks.style.height = "";
        }
      }

      const hRect = heroScene.getBoundingClientRect();
      heroTop = hRect.top + window.scrollY;
      heroH = heroScene.offsetHeight;

      if (desks) {
        const dRect = desks.getBoundingClientRect();
        desksTop = dRect.top + window.scrollY;
        desksH = desks.offsetHeight;
      }

      if (closing) {
        const cRect = closing.getBoundingClientRect();
        closingTop = cRect.top + window.scrollY;
        closingH = closing.offsetHeight;
      }

      stage.querySelectorAll<SVGSVGElement>(".zc-zip-svg").forEach((svg) => {
        svg.setAttribute("viewBox", `0 0 ${stage.clientWidth} ${stage.clientHeight}`);
      });
    };

    const renderFrame = () => {
      ticking = false;
      const y = window.scrollY;

      // 1. Hero zipper scene
      const hp = clamp((y - heroTop) / Math.max(1, heroH - vh));
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const zy = h * zyFrac;
      const t1 = clamp(hp / 0.42);
      const t2 = clamp((hp - 0.38) / 0.3);
      const t3 = clamp((hp - 0.54) / 0.36);
      const e1 = easeIO(t1);
      const open = easeIO(t2);
      const txPct = 6 + 94 * e1;
      const tx = (w * txPct) / 100;
      const g = e1 * (vw < 760 ? h * 0.1 : h * 0.17);

      stage.style.setProperty("--tx", `${txPct.toFixed(2)}%`);
      stage.style.setProperty("--g", `${g.toFixed(1)}px`);
      stage.style.setProperty("--open", open.toFixed(3));
      stage.style.setProperty("--hint", clamp(1 - t1 * 8).toFixed(3));
      stage.style.setProperty("--sun", (1 + t1 * 0.06).toFixed(3));
      stage.style.setProperty("--c0", easeOut(clamp(t3 / 0.52)).toFixed(3));
      stage.style.setProperty("--c1", easeOut(clamp((t3 - 0.16) / 0.52)).toFixed(3));
      stage.style.setProperty("--c2", easeOut(clamp((t3 - 0.32) / 0.52)).toFixed(3));

      setLine(edgeARef.current, 0, zy - g, tx, zy);
      setLine(teethARef.current, 0, zy - g - 5, tx, zy - 5);
      setLine(edgeBRef.current, 0, zy + g, tx, zy);
      setLine(teethBRef.current, 0, zy + g + 5, tx, zy + 5);
      setLine(closedRailRef.current, tx, zy, w, zy);
      setLine(closedTeethRef.current, tx, zy, w, zy);
      setLine(closedHiRef.current, tx, zy, w, zy);

      // 2. Scroll-pinned horizontal desks color mix
      if (desks && vw >= 760) {
        const dp = clamp((y - desksTop) / Math.max(1, desksH - vh));
        desks.style.setProperty("--dx", (dp * maxDX).toFixed(1));
        desks.style.setProperty("--p", dp.toFixed(3));
        const seg = dp * (deskColors.length - 1);
        const idx = Math.min(deskColors.length - 2, Math.floor(seg));
        desks.style.setProperty(
          "--desk-bg",
          mixHex(deskColors[idx], deskColors[idx + 1], easeIO(seg - idx))
        );
      }

      // 3. Visit photo subtle parallax
      if (visitPhoto) {
        const vr = visitPhoto.getBoundingClientRect();
        const vp = clamp((vh - vr.top) / (vh + vr.height));
        visitPhoto.style.setProperty("--vp", vp.toFixed(3));
      }

      // 4. Closing packs rising fan
      if (closing) {
        const cp = clamp((y + vh - closingTop) / (vh + closingH * 0.5));
        closing.style.setProperty("--rise", easeOut(clamp(cp * 1.6)).toFixed(3));
      }
    };

    const req = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(renderFrame);
      }
    };

    const onResize = () => {
      measure();
      req();
    };

    measure();
    renderFrame();
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", req);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Observe Stats counter
  useEffect(() => {
    const el = document.getElementById("zc-stats-band");
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!statsInView) return;
    const t0 = performance.now();
    const dur = 1100;
    let raf = 0;
    const tick = (now: number) => {
      const k = easeOut(clamp((now - t0) / dur));
      setBagCount(Math.round(26 * k));
      setRadiusCount(Math.round(10 * k));
      if (k < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [statsInView]);

  // Observe Dispatch Map arcs + animateMotion parcels
  useEffect(() => {
    const card = mapCardRef.current;
    if (!card || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMapInView(true);
          window.setTimeout(() => {
            mapSvgRef.current
              ?.querySelectorAll("animateMotion")
              .forEach((anim) => {
                try {
                  (anim as unknown as { beginElement: () => void }).beginElement();
                } catch {
                  // Safe ignore if browser doesn't support SMIL beginElement
                }
              });
          }, 900);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(card);
    return () => io.disconnect();
  }, []);

  // Sliding tab ink underline position
  useEffect(() => {
    const tabsEl = tabsRef.current;
    const inkEl = tabInkRef.current;
    if (!tabsEl || !inkEl) return;
    const activeBtn = tabsEl.querySelector<HTMLButtonElement>(
      `[data-tab-idx="${activeTab}"]`
    );
    if (!activeBtn) return;
    inkEl.style.width = `${activeBtn.offsetWidth}px`;
    inkEl.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }, [activeTab]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2200);
  }, []);

  const handleCopyEmail = useCallback(() => {
    const done = () => {
      setCopiedEmail(true);
      showToast(`Copied ${email}`);
      window.setTimeout(() => setCopiedEmail(false), 1600);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(done).catch(done);
    } else {
      done();
    }
  }, [email, showToast]);

  const jumpToFormWithTopic = (nextTopic: string) => {
    setTopic(nextTopic);
    const el = document.getElementById("write");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => nameInputRef.current?.focus({ preventScroll: true }), 650);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    const nextErrs: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      nextErrs.name = "Add your name so we know who to reply to.";
    }
    const digits = form.phone.replace(/\D/g, "");
    if (!form.phone.trim()) {
      nextErrs.phone = "Enter your 10-digit mobile number so our team can reach you.";
    } else if (digits.length < 10 || digits.length > 15) {
      nextErrs.phone = "Enter a valid 10 to 15 digit mobile number.";
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(form.email.trim())) {
      nextErrs.email = "Enter an email like name@example.com.";
    }
    if (form.message.trim().length < 10) {
      nextErrs.message = "Tell us a little more — at least 10 characters.";
    }

    if (Object.keys(nextErrs).length > 0) {
      setErrors(nextErrs);
      setShaking(false);
      window.requestAnimationFrame(() => setShaking(true));
      return;
    }

    setErrors({});
    setBusy(true);

    const metaParts: string[] = [`Topic: ${topic}`];
    if (form.orderNumber.trim()) metaParts.push(`Order: ${form.orderNumber.trim()}`);
    if (activeTopicObj.fields === "bulk") {
      metaParts.push(`Business: ${bizType}`, `Volume: ${volumeKg} kg/mo`);
      if (form.city.trim()) metaParts.push(`City: ${form.city.trim()}`);
    }
    if (activeTopicObj.fields === "product") {
      metaParts.push(`Product: ${form.product}`);
    }
    if (activeTopicObj.fields === "retail") {
      if (form.storeName.trim()) metaParts.push(`Store: ${form.storeName.trim()}`);
      if (form.city.trim()) metaParts.push(`City: ${form.city.trim()}`);
    }
    if (activeTopicObj.fields === "press" && form.company.trim()) {
      metaParts.push(`Org: ${form.company.trim()}`);
    }
    if (form.waUpdates) metaParts.push("WhatsApp updates: Yes");

    try {
      const res = await customerApi<{ id: string }>("/api/site-config/queries", {
        method: "POST",
        body: JSON.stringify({
          requestId,
          source: "enquiry",
          name: form.name.trim(),
          mobile: digits,
          email: form.email.trim(),
          kind: activeTopicObj.apiKind,
          message: `[${metaParts.join(" · ")}]\n\n${form.message.trim()}`,
        }),
      });
      setTicketRef(res.id || `FMX-${Date.now().toString().slice(-6)}`);
      setRequestId(createRequestUuid());
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to send your message right now. Please try WhatsApp or call us."
      );
    } finally {
      setBusy(false);
    }
  };

  // Precompute Dispatch Map SVG coordinates
  const mapHubXY = useMemo(() => projectIndia(MAP_HUB.lat, MAP_HUB.lon), []);
  const mapArcs = useMemo(
    () =>
      MAP_CITIES.map(([city, lat, lon]) => {
        const [x, y] = projectIndia(lat, lon);
        const mx = (mapHubXY[0] + x) / 2;
        const my = (mapHubXY[1] + y) / 2;
        const dx = x - mapHubXY[0];
        const dy = y - mapHubXY[1];
        const cx = mx - dy * 0.24;
        const cy = my + dx * 0.24 - 16;
        const d = `M${mapHubXY[0].toFixed(1)} ${mapHubXY[1].toFixed(1)} Q${cx.toFixed(
          1
        )} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
        const anchor = x > mapHubXY[0] + 34 ? "start" : x < mapHubXY[0] - 34 ? "end" : "middle";
        const ox = anchor === "start" ? 8 : anchor === "end" ? -8 : 0;
        const oy = anchor === "middle" ? (y < mapHubXY[1] ? -9 : 16) : 4;
        return { city, x, y, d, anchor, ox, oy };
      }),
    [mapHubXY]
  );

  const mapDots = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let x = 24; x < 590; x += 26) {
      for (let y = 24; y < 510; y += 26) {
        pts.push([x, y]);
      }
    }
    return pts;
  }, []);

  const configuredLocations =
    reachOutCfg.locations && reachOutCfg.locations.length > 0
      ? reachOutCfg.locations
      : REACH_OUT_PAGE_DATA.locations;
  const locations = configuredLocations.filter((l) => l.enabled);
  const locationIcons = [Factory, Building2, Warehouse];
  const primaryLoc = locations[0];
  const millName =
    primaryLoc?.name || mCfg.manufacturedBy || MANUFACTURER_DATA.manufacturedBy.name;
  const customHeroTitle =
    reachOutCfg.title && reachOutCfg.title !== REACH_OUT_PAGE_DATA.title
      ? reachOutCfg.title
      : "";
  const heroTitleParts = customHeroTitle.trim().split(/\s+/);
  const heroLead =
    heroTitleParts.length > 1
      ? heroTitleParts.slice(0, -1).join(" ")
      : customHeroTitle || "Ask us";
  const heroAccent =
    heroTitleParts.length > 1
      ? heroTitleParts[heroTitleParts.length - 1]
      : customHeroTitle
        ? ""
        : "anything.";
  const heroBadge =
    reachOutCfg.badge && reachOutCfg.badge !== REACH_OUT_PAGE_DATA.badge
      ? reachOutCfg.badge
      : "Contact · Guntur, Andhra Pradesh";
  const heroLede =
    reachOutCfg.subtitle && reachOutCfg.subtitle !== REACH_OUT_PAGE_DATA.subtitle
      ? reachOutCfg.subtitle
      : "Order update, bulk rice quote, or want to reach our Guntur mill directly? A real person reads every message personally.";
  const buyTabs = BUY_TABS_FACTORY(millName);
  const primaryMapHref = primaryLoc
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        [primaryLoc.name, primaryLoc.address].filter(Boolean).join(", ")
      )}`
    : "https://www.google.com/maps/search/?api=1&query=Farminix+Private+Limited+Gorantla+Guntur";

  const renderCover = (isDuplicate: boolean) => (
    <div className="zc-cover">
      <div className="zc-container zc-cover-inner">
        <div className="zc-cover-grid">
          <div className="zc-cover-copy text-left">
            <nav className="zc-breadcrumb" aria-label={isDuplicate ? undefined : "Breadcrumb"}>
              <Link href="/" tabIndex={isDuplicate ? -1 : undefined}>
                Home
              </Link>{" "}
              / <span>Contact</span>
            </nav>
            <p className="zc-eyebrow">
              <span className="zc-dot" aria-hidden="true" />
              {heroBadge}
            </p>
            {isDuplicate ? (
              <div className="zc-retro zc-h1">
                <SplitText text={heroLead} accent={heroAccent} active={loaded} />
              </div>
            ) : (
              <h1 className="zc-retro" id="zc-hero-title">
                <SplitText text={heroLead} accent={heroAccent} active={loaded} />
              </h1>
            )}
            <p className="zc-lede">{heroLede}</p>
            <div className="zc-skip-row">
              <Link
                href="/orders"
                tabIndex={isDuplicate ? -1 : undefined}
                className="zc-text-link"
              >
                Track an order
              </Link>
              <a
                href="#write"
                tabIndex={isDuplicate ? -1 : undefined}
                className="zc-text-link"
              >
                Write to us
              </a>
              <a
                href="#desks"
                tabIndex={isDuplicate ? -1 : undefined}
                className="zc-text-link"
              >
                Bulk &amp; trade
              </a>
            </div>
          </div>

          <div className="zc-hero-art" aria-hidden="true">
            <div className="zc-sun" />
            <div className="zc-pack zc-pack--a">
              <Image
                src="/sites/farminix/cutout-chilly.webp"
                alt=""
                width={275}
                height={420}
                loading="eager"
              />
            </div>
            <div className="zc-pack zc-pack--b">
              <Image
                src="/sites/farminix/cutout-rice.webp"
                alt=""
                width={460}
                height={783}
                loading="eager"
                fetchPriority={isDuplicate ? "auto" : "high"}
              />
            </div>
            <div className="zc-pack zc-pack--c">
              <Image
                src="/sites/farminix/cutout-turmeric.webp"
                alt=""
                width={330}
                height={507}
                loading="eager"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div ref={pageRef} className={`zc-page${loaded ? " is-loaded" : ""}`}>
      {/* 1. ZOFF Scroll-to-Unzip Hero revealing "Pick a line." */}
      <section
        ref={heroSceneRef}
        className="zc-hero-scene"
        aria-labelledby="zc-hero-title"
      >
        <div ref={stageRef} className="zc-stage">
          {/* Underlayer: "Pick a line." */}
          <div className="zc-under" id="lines">
            <div className="zc-container zc-under-inner">
              <div className="zc-under-head text-left">
                <h2 className="zc-retro zc-retro--cream">
                  Pick a <em>line.</em>
                </h2>
                <p>
                  Fastest to slowest, left to right. All three reach our team in
                  Guntur, Andhra Pradesh.
                </p>
              </div>

              <div className="zc-lines">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zc-line-card zc-line-card--wa"
                >
                  <span className="zc-line-icon">
                    <MessageCircle size={26} />
                  </span>
                  <span className="zc-line-body text-left">
                    <span className="zc-line-kicker">Fastest reply</span>
                    <span className="zc-line-title">WhatsApp us</span>
                    <span className="zc-line-value">{phone}</span>
                  </span>
                  <span className="zc-line-go" aria-hidden="true">
                    <ArrowRight size={18} />
                  </span>
                  <span className="zc-line-note text-left">
                    Share a photo of the bag and your order number. Most chats
                    get a reply the same day.
                  </span>
                </a>

                <a
                  href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                  className="zc-line-card zc-line-card--call"
                >
                  <span className="zc-line-icon">
                    <Phone size={26} />
                  </span>
                  <span className="zc-line-body text-left">
                    <span className="zc-line-kicker">Talk it through</span>
                    <span className="zc-line-title">Call the desk</span>
                    <span className="zc-line-value">{phone}</span>
                  </span>
                  <span className="zc-line-go" aria-hidden="true">
                    <ArrowRight size={18} />
                  </span>
                  <span className="zc-line-note text-left">
                    {supportHoursLabel}
                  </span>
                </a>

                <a
                  href={`mailto:${email}`}
                  className="zc-line-card zc-line-card--mail"
                >
                  <span className="zc-line-icon">
                    <Mail size={26} />
                  </span>
                  <span className="zc-line-body text-left">
                    <span className="zc-line-kicker">For the long version</span>
                    <span className="zc-line-title">Email the team</span>
                    <span className="zc-line-value">{email}</span>
                  </span>
                  <span className="zc-line-go" aria-hidden="true">
                    <ArrowRight size={18} />
                  </span>
                  <span className="zc-line-note text-left">
                    Replies within 24 hours. Add your order number in the
                    subject line.
                  </span>
                </a>
              </div>

              <p
                className={`zc-status${deskOpen === false ? " is-closed" : ""}`}
                role="status"
              >
                <i aria-hidden="true" />
                <span>{deskStatusLabel}</span>
              </p>
            </div>
          </div>

          {/* Unzipping Top Half */}
          <div className="zc-half zc-half--a">
            {renderCover(false)}
            <svg className="zc-zip-svg" aria-hidden="true">
              <line ref={edgeARef} className="zc-rail" />
              <line ref={teethARef} className="zc-teeth" />
            </svg>
          </div>

          {/* Unzipping Bottom Half */}
          <div className="zc-half zc-half--b" aria-hidden="true">
            {renderCover(true)}
            <svg className="zc-zip-svg" aria-hidden="true">
              <line ref={edgeBRef} className="zc-rail" />
              <line ref={teethBRef} className="zc-teeth" />
            </svg>
          </div>

          {/* Closed Zipper Teeth + Slider + Scroll Hint */}
          <svg className="zc-zip-svg" style={{ zIndex: 3 }} aria-hidden="true">
            <line ref={closedRailRef} className="zc-rail" />
            <line ref={closedTeethRef} className="zc-teeth" />
            <line ref={closedHiRef} className="zc-teeth-hi" />
          </svg>

          <div className="zc-zip-tab" aria-hidden="true">
            <span className="zc-zip-body" />
            <span className="zc-zip-pull" />
          </div>

          <div className="zc-hint zc-hand" aria-hidden="true">
            <svg viewBox="0 0 44 36" style={{ transform: "scaleY(-1) rotate(8deg)" }}>
              <path d="M40 30C26 30 12 24 8 6m0 0-4 8m4-8 7 5" />
            </svg>
            <span>scroll to unzip</span>
          </div>
        </div>
      </section>

      {/* 2. USP Marquee Strip */}
      <div className="zc-usp" role="region" aria-label="Why Farminix">
        <div className="zc-usp__track" aria-hidden="true">
          {[0, 1].map((dup) =>
            USP_ITEMS.map((item) => (
              <span key={`${dup}-${item}`} className="zc-usp__item">
                <span>{item}</span>
                <svg viewBox="0 0 24 24">
                  <path d="M12 1c.6 5.6 4.4 9.4 11 11-6.6 1.6-10.4 5.4-11 11-.6-5.6-4.4-9.4-11-11 6.6-1.6 10.4-5.4 11-11z" />
                </svg>
              </span>
            ))
          )}
        </div>
      </div>

      {/* 3. Sticky Write-to-Us Form (wired to real /api/site-config/queries) */}
      <section
        className="zc-section zc-form-section"
        id="write"
        aria-labelledby="zc-form-title"
      >
        <div className="zc-container zc-form-grid">
          <div className="zc-form-aside text-left">
            <p className="zc-eyebrow">
              <span className="zc-dot" aria-hidden="true" />
              Write to us
            </p>
            <h2 className="zc-retro" id="zc-form-title">
              <SplitText text="Tell us" accent="everything." active />
            </h2>
            <p className="zc-lede zc-rise" data-zc-reveal>
              The more detail, the faster the fix. Your order number and a quick
              bag photo help most.
            </p>
            <ol
              className="zc-next-steps zc-rise"
              data-zc-reveal
              style={{ "--d": 1 } as CSSProperties}
            >
              <li>
                <div>
                  <b>You hit send</b>
                  <span>You get a ticket reference straight away.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>A person in Guntur reads it</b>
                  <span>They check your order or stock request personally.</span>
                </div>
              </li>
              <li>
                <div>
                  <b>You hear back</b>
                  <span>Within 24 hours, Monday to Saturday.</span>
                </div>
              </li>
            </ol>
            <p
              className="zc-promise-note zc-hand zc-rise"
              data-zc-reveal
              style={{ "--d": 2 } as CSSProperties}
            >
              no bots, promise.
            </p>
          </div>

          <div className="zc-form-card zc-sticker zc-rise" data-zc-reveal>
            {!reachOutCfg.enabled ? (
              <div role="status" className="py-10 space-y-3 text-center">
                <h3 className="zoff-font-display text-3xl text-[#141210]">
                  Message desk is temporarily paused
                </h3>
                <p className="text-sm text-[#4a4640] max-w-md mx-auto">
                  Please call {phone} or email {email} and our team will help you right away.
                </p>
              </div>
            ) : ticketRef ? (
              <div role="status" className="py-4 space-y-5 text-left">
                <h3 className="zoff-font-display text-4xl sm:text-5xl text-[#141210] leading-none">
                  Message received.
                </h3>
                <div className="zc-ticket mt-6">
                  <span className="zc-stamp">
                    <span>
                      READ IN
                      <br />
                      GUNTUR
                    </span>
                  </span>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
                    <dt className="zoff-font-mono text-[11px] uppercase tracking-widest text-[#4a4640] pt-1">
                      Ticket
                    </dt>
                    <dd className="zoff-font-mono text-base font-bold text-[#141210] break-all">
                      {ticketRef}
                    </dd>
                    <dt className="zoff-font-mono text-[11px] uppercase tracking-widest text-[#4a4640] pt-0.5">
                      Topic
                    </dt>
                    <dd className="font-semibold text-[#141210]">{topic}</dd>
                    <dt className="zoff-font-mono text-[11px] uppercase tracking-widest text-[#4a4640] pt-0.5">
                      Reply to
                    </dt>
                    <dd className="font-semibold text-[#141210] break-all">
                      {form.phone || form.email}
                    </dd>
                    <dt className="zoff-font-mono text-[11px] uppercase tracking-widest text-[#4a4640] pt-0.5">
                      Expect
                    </dt>
                    <dd className="font-semibold text-[#141210]">
                      A reply within 24 hours
                    </dd>
                  </dl>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    className="zc-btn zc-btn--paper"
                    onClick={() => {
                      setTicketRef("");
                      setForm({
                        name: "",
                        email: "",
                        phone: "",
                        orderNumber: "",
                        city: "",
                        product: "Farminix Family Choice Rice",
                        storeName: "",
                        company: "",
                        message: "",
                        waUpdates: false,
                      });
                    }}
                  >
                    Send another
                  </button>
                  <Link href="/products" className="zc-btn">
                    Keep shopping
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className={shaking ? "is-shaking" : undefined}
                onAnimationEnd={() => setShaking(false)}
              >
                <div>
                  <span className="zc-chip-label" id="zc-topic-label">
                    What&apos;s this about?
                  </span>
                  <div
                    className="zc-chips zc-topics-grid"
                    role="radiogroup"
                    aria-labelledby="zc-topic-label"
                  >
                    {TOPICS.map((item) => (
                      <label key={item.value} className="zc-chip">
                        <input
                          type="radio"
                          name="topic"
                          value={item.value}
                          checked={topic === item.value}
                          onChange={() => setTopic(item.value)}
                        />
                        <span>{item.value}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl border-2 border-[#c0261a] bg-[#fff5f5] px-4 py-3 text-sm font-semibold text-[#b3261e]"
                  >
                    {submitError}
                  </div>
                )}

                <div className="zc-two">
                  <div
                    className={`zc-field${
                      errors.name
                        ? " is-invalid"
                        : form.name.trim().length >= 2
                          ? " is-valid"
                          : ""
                    }`}
                  >
                    <input
                      ref={nameInputRef}
                      id="zc-f-name"
                      placeholder="Ananya Rao"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, name: e.target.value }));
                        if (errors.name) setErrors((p) => ({ ...p, name: "" }));
                      }}
                    />
                    <label htmlFor="zc-f-name">Your name</label>
                    <span className="zc-tick" aria-hidden="true">
                      <Check size={13} strokeWidth={3} />
                    </span>
                    {errors.name && <span className="zc-err">{errors.name}</span>}
                  </div>

                  <div
                    className={`zc-field${
                      errors.email
                        ? " is-invalid"
                        : form.email.trim() &&
                            /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(form.email.trim())
                          ? " is-valid"
                          : ""
                    }`}
                  >
                    <input
                      id="zc-f-email"
                      type="email"
                      placeholder="you@kitchen.in"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, email: e.target.value }));
                        if (errors.email) setErrors((p) => ({ ...p, email: "" }));
                      }}
                    />
                    <label htmlFor="zc-f-email">Email</label>
                    <span className="zc-tick" aria-hidden="true">
                      <Check size={13} strokeWidth={3} />
                    </span>
                    {errors.email && <span className="zc-err">{errors.email}</span>}
                  </div>
                </div>

                <div
                  className={`zc-field${
                    errors.phone
                      ? " is-invalid"
                      : form.phone.replace(/\D/g, "").length >= 10
                        ? " is-valid"
                        : ""
                  }`}
                >
                  <input
                    id="zc-f-phone"
                    type="tel"
                    required
                    placeholder="+91 98xxx xxxxx"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, phone: e.target.value }));
                      if (errors.phone) setErrors((p) => ({ ...p, phone: "" }));
                    }}
                  />
                  <label htmlFor="zc-f-phone">
                    Phone{" "}
                    <span className="opacity-70 normal-case tracking-normal">
                      {activeTopicObj.fields === "bulk"
                        ? "(required for quotes)"
                        : "(required)"}
                    </span>
                  </label>
                  <span className="zc-tick" aria-hidden="true">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  {errors.phone && <span className="zc-err">{errors.phone}</span>}
                </div>

                {/* Conditional Topic Fields */}
                <div className={`zc-cond${activeTopicObj.fields === "order" ? " show" : ""}`}>
                  <div>
                    <div className="zc-cond-pad zc-two">
                      <div className="zc-field">
                        <input
                          id="zc-f-order"
                          placeholder="#FMX1042"
                          value={form.orderNumber}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, orderNumber: e.target.value }))
                          }
                        />
                        <label htmlFor="zc-f-order">Order number (optional)</label>
                      </div>
                      <a
                        href={waPhotoHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="zc-upload"
                      >
                        <Camera size={22} className="shrink-0 text-[#4f1891]" />
                        <span className="text-left">
                          <b className="block text-sm text-[#141210]">
                            Add a photo of the bag
                          </b>
                          <small className="text-xs text-[#4a4640]">
                            Opens WhatsApp · JPG or PNG
                          </small>
                        </span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className={`zc-cond${activeTopicObj.fields === "bulk" ? " show" : ""}`}>
                  <div>
                    <div className="zc-cond-pad space-y-4">
                      <div>
                        <span className="zc-chip-label">Your business</span>
                        <div className="zc-chips">
                          {["Restaurant", "Caterer", "Hostel / Mess", "Hotel", "Other"].map(
                            (b) => (
                              <label key={b} className="zc-chip">
                                <input
                                  type="radio"
                                  name="bizType"
                                  value={b}
                                  checked={bizType === b}
                                  onChange={() => setBizType(b)}
                                />
                                <span>{b}</span>
                              </label>
                            )
                          )}
                        </div>
                      </div>
                      <div className="zc-range-wrap">
                        <div className="flex justify-between items-baseline mb-2">
                          <label
                            htmlFor="zc-f-vol"
                            className="zc-chip-label mb-0"
                          >
                            Monthly quantity
                          </label>
                          <output className="zoff-font-display text-2xl text-[#4f1891]">
                            {volumeKg >= 1000 ? "1,000+ kg" : `${volumeKg} kg`}
                          </output>
                        </div>
                        <input
                          id="zc-f-vol"
                          type="range"
                          min={25}
                          max={1000}
                          step={25}
                          value={volumeKg}
                          style={
                            {
                              "--fill": `${((volumeKg - 25) / (1000 - 25)) * 100}%`,
                            } as CSSProperties
                          }
                          onChange={(e) => setVolumeKg(Number(e.target.value))}
                        />
                      </div>
                      <div className="zc-field">
                        <input
                          id="zc-f-city"
                          placeholder="Guntur"
                          value={form.city}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, city: e.target.value }))
                          }
                        />
                        <label htmlFor="zc-f-city">City</label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`zc-cond${activeTopicObj.fields === "product" ? " show" : ""}`}>
                  <div>
                    <div className="zc-cond-pad">
                      <div className="zc-field">
                        <select
                          id="zc-f-product"
                          value={form.product}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, product: e.target.value }))
                          }
                        >
                          {productOptions.map((name) => (
                            <option key={name} value={name}>
                              {name}
                            </option>
                          ))}
                        </select>
                        <label htmlFor="zc-f-product">Which product?</label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`zc-cond${activeTopicObj.fields === "retail" ? " show" : ""}`}>
                  <div>
                    <div className="zc-cond-pad zc-two">
                      <div className="zc-field">
                        <input
                          id="zc-f-store"
                          placeholder="Store name"
                          value={form.storeName}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, storeName: e.target.value }))
                          }
                        />
                        <label htmlFor="zc-f-store">Store or distributor</label>
                      </div>
                      <div className="zc-field">
                        <input
                          id="zc-f-rcity"
                          placeholder="Vijayawada"
                          value={form.city}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, city: e.target.value }))
                          }
                        />
                        <label htmlFor="zc-f-rcity">City</label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`zc-cond${activeTopicObj.fields === "press" ? " show" : ""}`}>
                  <div>
                    <div className="zc-cond-pad">
                      <div className="zc-field">
                        <input
                          id="zc-f-company"
                          placeholder="Publication or brand"
                          value={form.company}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, company: e.target.value }))
                          }
                        />
                        <label htmlFor="zc-f-company">Publication or company</label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`zc-field${errors.message ? " is-invalid" : ""}`}>
                  <textarea
                    id="zc-f-msg"
                    rows={4}
                    maxLength={1000}
                    placeholder={activeTopicObj.hint}
                    value={form.message}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, message: e.target.value }));
                      if (errors.message) setErrors((p) => ({ ...p, message: "" }));
                    }}
                  />
                  <label htmlFor="zc-f-msg">Message</label>
                  <span className="zc-counter">{form.message.length} / 1000</span>
                  {errors.message && <span className="zc-err">{errors.message}</span>}
                </div>

                <label className="zc-check">
                  <input
                    type="checkbox"
                    checked={form.waUpdates}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, waUpdates: e.target.checked }))
                    }
                  />
                  <span>Send me updates about this request on WhatsApp</span>
                </label>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={busy}
                    className="zc-btn flex-1 min-w-[200px]"
                  >
                    {busy ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <span>Send message</span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zc-text-link"
                  >
                    Prefer WhatsApp? Chat now
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 4. Scroll-Pinned Color-Shifting Direct Desks */}
      <section
        ref={desksRef}
        id="desks"
        className="zc-desks"
        aria-labelledby="zc-desks-title"
      >
        <div className="zc-desks-stage">
          <div ref={desksTrackRef} className="zc-desks-track">
            <div className="zc-desks-intro text-left">
              <p className="zc-eyebrow text-white">
                <span
                  className="zc-dot"
                  style={{ background: "#ffdf23" }}
                  aria-hidden="true"
                />
                Direct lines
              </p>
              <h2 className="zc-retro zc-retro--cream" id="zc-desks-title">
                Right desk, <em>first time.</em>
              </h2>
              <p className="mt-3 text-lg font-medium text-[#fff9dc]/90 max-w-[30ch]">
                Pick the team that handles your enquiry and skip the sorting
                queue.
              </p>
              <span className="zc-desks-hint">
                <span className="hidden md:inline">Keep scrolling</span>
                <span className="md:hidden">Swipe the desks</span>
                <ArrowRight size={16} />
              </span>
            </div>

            {DESKS.map((desk) => (
              <article
                key={desk.title}
                className="zc-desk text-left"
                style={{ "--tag": desk.tagBg } as CSSProperties}
              >
                <span className="zc-desk-tag">{desk.tag}</span>
                <h3>{desk.title}</h3>
                <p>{desk.desc}</p>
                <span className="zoff-font-mono text-sm text-[#4f1891] font-semibold">
                  {email}
                </span>
                <Image
                  src={desk.image}
                  alt=""
                  width={220}
                  height={260}
                  className="zc-desk-art"
                />
                <div className="flex gap-2.5 mt-auto relative z-10">
                  <button
                    type="button"
                    onClick={() => jumpToFormWithTopic(desk.topic)}
                    className="zc-btn flex-1 text-sm min-h-[50px] px-4"
                  >
                    <Mail size={16} />
                    <span>Write to desk</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={`zc-copy-btn${copiedEmail ? " done" : ""}`}
                    aria-label={`Copy ${email}`}
                    title={`Copy ${email}`}
                  >
                    {copiedEmail ? <Check size={18} /> : <Copy size={18} />}
                  </button>
                </div>
              </article>
            ))}

            <article className="zc-desk zc-desk--outro text-left">
              <span
                className="zc-desk-tag"
                style={{ background: "#ffdf23", color: "#141210" }}
              >
                Not sure?
              </span>
              <h3>Just write to us.</h3>
              <p>We&apos;ll route it to the right team for you.</p>
              <div className="mt-auto">
                <button
                  type="button"
                  onClick={() => jumpToFormWithTopic("Something else")}
                  className="zc-btn zc-btn--paper"
                >
                  <span>Open the form</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            </article>
          </div>
          <div className="zc-desks-bar" aria-hidden="true">
            <i />
          </div>
        </div>
      </section>

      {/* 5. Farminix in Numbers (Real verified facts) */}
      <section className="zc-section" id="zc-stats-band" aria-label="Farminix in numbers">
        <div className="zc-container zc-stats">
          <div className="zc-stat text-left zc-rise" data-zc-reveal>
            <b>{bagCount} Kg</b>
            <span className="text-[15px] text-[#4a4640] max-w-[20ch]">
              moisture-lock Family Choice Rice bags direct from our mill
            </span>
          </div>
          <div
            className="zc-stat text-left zc-rise"
            data-zc-reveal
            style={{ "--d": 1 } as CSSProperties}
          >
            <b>{radiusCount} km</b>
            <span className="text-[15px] text-[#4a4640] max-w-[20ch]">
              free doorstep delivery radius around Gorantla, Guntur
            </span>
          </div>
          <figure
            className="zc-stat zc-stat--tv text-left zc-rise"
            data-zc-reveal
            style={{ "--d": 2 } as CSSProperties}
          >
            <div className="rounded-xl overflow-hidden border border-[#141210]/20 aspect-[16/10]">
              <Image
                src="/sites/farminix/home-farm-hero.webp"
                alt="Farminix rice bags beside paddy fields in Guntur"
                width={640}
                height={390}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="text-sm font-semibold text-[#141210] px-1 pt-1">
              Milled in Sattenapalli · Delivered across Guntur
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 6. Mint "Grab Farminix near you" Tabs */}
      <section className="zc-section zc-buy" aria-labelledby="zc-buy-title">
        <div className="zc-container text-left">
          <p className="zc-eyebrow">
            <span className="zc-dot" style={{ background: "#141210" }} />
            Want it faster?
          </p>
          <h2 className="zc-retro zc-retro--cream" id="zc-buy-title">
            Order Farminix <em>your way.</em>
          </h2>
          <p className="zc-lede text-[#12352f]">
            Most questions start with &ldquo;how do I get a bag today?&rdquo;
            Here are the quickest routes.
          </p>

          <div
            ref={tabsRef}
            className="zc-tabs"
            role="tablist"
            aria-label="How to order"
          >
            <span ref={tabInkRef} className="zc-tab-ink" aria-hidden="true" />
            {buyTabs.map((t, i) => (
              <button
                key={t.id}
                data-tab-idx={i}
                type="button"
                role="tab"
                aria-selected={activeTab === i}
                onClick={() => setActiveTab(i)}
                className="zc-tab"
              >
                {t.label}
              </button>
            ))}
          </div>

          <div key={activeTab} className="zc-pills" role="tabpanel">
            {buyTabs[activeTab].pills.map((pill, i) =>
              pill.external ? (
                <a
                  key={pill.title}
                  href={pill.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zc-pill"
                  style={
                    { "--i": i, "--c": pill.color } as CSSProperties
                  }
                >
                  <span className="zc-mark">{pill.mark}</span>
                  <span>
                    {pill.title}
                    <small>{pill.sub}</small>
                  </span>
                </a>
              ) : (
                <Link
                  key={pill.title}
                  href={pill.href}
                  className="zc-pill"
                  style={
                    { "--i": i, "--c": pill.color } as CSSProperties
                  }
                >
                  <span className="zc-mark">{pill.mark}</span>
                  <span>
                    {pill.title}
                    <small>{pill.sub}</small>
                  </span>
                </Link>
              )
            )}
          </div>

          <p className="mt-7 font-semibold text-sm text-[#12352f]">
            Want to stock Farminix in your store?{" "}
            <button
              type="button"
              onClick={() => jumpToFormWithTopic("Retail & Distribution")}
              className="zc-text-link"
            >
              Tell the trade desk
            </button>
          </p>
        </div>
      </section>

      {/* 7. Visit Plant Card + Animated Dispatch Map + All Locations */}
      <section className="zc-section" id="locations" aria-labelledby="zc-visit-title">
        <div className="zc-container text-left">
          <p className="zc-eyebrow">
            <span className="zc-dot" aria-hidden="true" />
            Where the milling happens
          </p>
          <h2 className="zc-retro" id="zc-visit-title">
            Come visit <em>the mill.</em>
          </h2>
          <p className="zc-lede">
            Every Farminix bag is Sortex cleaned and packed in Andhra Pradesh.
            Visits are arranged by appointment.
          </p>

          <div className="zc-visit-grid">
            <article className="zc-sticker overflow-hidden flex flex-col bg-white">
              <div ref={visitPhotoRef} className="zc-visit-photo">
                <Image
                  src="/sites/farminix/home-farm-hero.webp"
                  alt="Farminix Family Choice Rice bags in sunlit paddy fields"
                  width={1000}
                  height={666}
                  className="w-full h-full object-cover"
                />
                <span className="absolute left-3.5 top-3.5 zoff-font-mono text-[11px] uppercase tracking-[0.14em] bg-[#ffdf23] border-[1.5px] border-[#141210] px-3 py-1 rounded-full font-semibold">
                  The mill
                </span>
              </div>
              <div className="p-6 flex flex-col gap-3.5 flex-1">
                <h3 className="zoff-font-display text-3xl text-[#141210]">
                  {primaryLoc?.name || MANUFACTURER_DATA.manufacturedBy.name}
                </h3>
                <address className="not-italic text-sm sm:text-base text-[#4a4640] leading-relaxed whitespace-pre-wrap">
                  {primaryLoc?.address || MANUFACTURER_DATA.manufacturedBy.address}
                </address>
                <p className="flex items-center gap-2 zoff-font-mono text-xs text-[#4a4640]">
                  <Clock size={16} />
                  <span>Visits by appointment · Mon–Sat</span>
                </p>
                <div className="flex flex-wrap gap-3 mt-auto pt-2">
                  <a
                    href={primaryMapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zc-btn zc-btn--paper flex-1 min-w-[160px] text-sm"
                  >
                    <MapPin size={17} />
                    <span>Get directions</span>
                  </a>
                  <a
                    href={waVisitHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zc-btn zc-btn--wa flex-1 min-w-[160px] text-sm"
                  >
                    <MessageCircle size={17} />
                    <span>Request a visit</span>
                  </a>
                </div>
              </div>
            </article>

            <article
              ref={mapCardRef}
              className={`zc-map-card${mapInView ? " in" : ""}`}
              aria-label="Dispatch network map centered on Guntur"
            >
              <header className="p-6 pb-0 flex justify-between items-start gap-4">
                <h3 className="zoff-font-display text-2xl sm:text-3xl leading-[1.06] text-[#fff9dc]">
                  Milled in Guntur.
                  <br />
                  <em className="not-italic text-[#ffdf23]">
                    Built for Indian kitchens.
                  </em>
                </h3>
                <span className="zoff-font-mono text-[10px] uppercase tracking-[0.12em] text-[#c8bfb2] text-right shrink-0">
                  Illustrative
                  <br />
                  not to scale
                </span>
              </header>
              <svg
                ref={mapSvgRef}
                className="zc-map-svg flex-1 w-full h-auto"
                viewBox="0 0 600 520"
                role="img"
                aria-label="Network arcs radiating from Guntur, Andhra Pradesh"
              >
                {mapDots.map(([x, y], i) => (
                  <circle key={i} className="zc-grid-dot" cx={x} cy={y} r={1.4} />
                ))}
                {mapArcs.map((a, i) => (
                  <path
                    key={`arc-${a.city}`}
                    className="zc-arc"
                    d={a.d}
                    style={{ "--i": i, "--len": 640 } as CSSProperties}
                  />
                ))}
                {[0, 2, 4, 6, 9, 11].map((ci, k) => {
                  const arc = mapArcs[ci];
                  if (!arc) return null;
                  return (
                    <circle key={`p-${arc.city}`} className="zc-parcel" r={4.5}>
                      <animateMotion
                        dur={`${(3.2 + k * 0.35).toFixed(2)}s`}
                        begin="indefinite"
                        repeatCount="indefinite"
                        path={arc.d}
                      />
                    </circle>
                  );
                })}
                {mapArcs.map((a) => (
                  <g key={`city-${a.city}`} className="zc-city">
                    <circle cx={a.x} cy={a.y} r={4} />
                    <text
                      x={a.x + a.ox}
                      y={a.y + a.oy}
                      textAnchor={a.anchor as "start" | "end" | "middle"}
                    >
                      {a.city.toUpperCase()}
                    </text>
                  </g>
                ))}
                <g className="zc-hub">
                  <circle className="zc-ring" cx={mapHubXY[0]} cy={mapHubXY[1]} r={9} />
                  <circle className="zc-core" cx={mapHubXY[0]} cy={mapHubXY[1]} r={9} />
                  <text x={mapHubXY[0] + 15} y={mapHubXY[1] + 5}>
                    {MAP_HUB.name}
                  </text>
                </g>
              </svg>
            </article>
          </div>

          {/* All Farminix Registered Addresses */}
          <div className="grid md:grid-cols-3 gap-5 mt-8">
            {locations.map((loc, idx) => {
              const Icon = locationIcons[idx % locationIcons.length];
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                [loc.name, loc.address].filter(Boolean).join(", ")
              )}`;
              return (
                <article
                  key={loc.id}
                  className="bg-[#f5efe4] border-2 border-[#141210] rounded-2xl p-5 shadow-[4px_5px_0_#141210] flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-xl bg-[#ffdf23] border-2 border-[#141210] flex items-center justify-center text-[#141210]">
                      <Icon size={18} />
                    </span>
                    <span className="zoff-font-mono text-xs font-bold text-[#4a4640]">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="zoff-font-display text-xl text-[#141210]">
                    {loc.label}
                  </h3>
                  {loc.name && (
                    <p className="zoff-font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#4f1891]">
                      {loc.name}
                    </p>
                  )}
                  <p className="text-xs text-[#3d3833] leading-relaxed flex-1 whitespace-pre-wrap">
                    {loc.address}
                  </p>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zc-text-link mt-1 text-[11px]"
                  >
                    <span>Open in Maps</span>
                    <ArrowUpRight size={14} />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. FAQ Accordions ("The usual suspects.") */}
      <section className="zc-section zc-faq" id="faq" aria-labelledby="zc-faq-title">
        <div className="zc-container zc-faq-grid text-left">
          <div>
            <p className="zc-eyebrow">
              <span className="zc-dot" aria-hidden="true" />
              Asked before you
            </p>
            <h2 className="zc-retro" id="zc-faq-title">
              The usual <em>suspects.</em>
            </h2>
            <p className="zc-lede">
              Six answers that cover most of our inbox.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`zc-faq-item${isOpen ? " is-open" : ""}`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 min-h-[68px] flex items-center justify-between gap-4 text-left font-semibold text-base sm:text-lg text-[#141210]"
                  >
                    <span>{item.q}</span>
                    <span className="zc-faq-icon" aria-hidden="true">
                      <Plus size={16} strokeWidth={2.5} />
                    </span>
                  </button>
                  <div className="zc-faq-panel" aria-hidden={!isOpen}>
                    <div>
                      <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#2e2a26] max-w-[62ch]">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Sky-Blue Closing Band + Rising Fanned Packs */}
      <section
        ref={closingRef}
        className="zc-closing"
        aria-labelledby="zc-close-title"
      >
        <div className="zc-container text-center">
          <h2 className="zc-retro zc-retro--cream" id="zc-close-title">
            Still got a <em>question?</em>
          </h2>
          <p className="text-base sm:text-xl font-semibold text-[#141210] mt-4 max-w-[36ch] mx-auto">
            WhatsApp is the fastest way to a real answer.
          </p>
          <div className="flex flex-wrap justify-center gap-3.5 mt-7 relative z-10">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="zc-btn zc-btn--wa"
            >
              <MessageCircle size={18} />
              <span>Chat on WhatsApp</span>
            </a>
            <a
              href={`tel:${phone.replace(/[^+\d]/g, "")}`}
              className="zc-btn zc-btn--paper"
            >
              <Phone size={18} />
              <span>Call us</span>
            </a>
          </div>
        </div>

        <div className="zc-closing-packs" aria-hidden="true">
          <Image
            src="/sites/farminix/cutout-chilly.webp"
            alt=""
            width={275}
            height={420}
            loading="lazy"
          />
          <Image
            src="/sites/farminix/cutout-whole-spices.webp"
            alt=""
            width={323}
            height={468}
            loading="lazy"
          />
          <Image
            src="/sites/farminix/cutout-rice.webp"
            alt=""
            width={460}
            height={783}
            loading="lazy"
          />
          <Image
            src="/sites/farminix/cutout-turmeric.webp"
            alt=""
            width={330}
            height={507}
            loading="lazy"
          />
          <Image
            src="/sites/farminix/cutout-dry-fruits.webp"
            alt=""
            width={329}
            height={489}
            loading="lazy"
          />
        </div>
      </section>

      <div
        className={`zc-toast${toast ? " show" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast}
      </div>
    </div>
  );
}
