"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";

interface IntroProductItem {
  id: string;
  label: string;
  image: string;
  sizeClass: string;
  fx: string;
  fy: string;
  fxMd: string;
  fyMd: string;
  rotStart: string;
  rotRest: string;
  fxExit: string;
  fyExit: string;
  delayMs: number;
}

const INTRO_PRODUCTS: IntroProductItem[] = [
  {
    id: "rice-bag",
    label: "Farminix 26 Kg Rice Bag",
    image: "/sites/farminix/farminix_rice_front.webp",
    sizeClass: "w-20 sm:w-28 md:w-36",
    fx: "-27vw",
    fy: "-24vh",
    fxMd: "-25vw",
    fyMd: "-22vh",
    rotStart: "-28deg",
    rotRest: "-10deg",
    fxExit: "-78vw",
    fyExit: "-72vh",
    delayMs: 460,
  },
  {
    id: "chilly",
    label: "Guntur Red Chilly Powder",
    image: "/sites/farminix/intro-chilly.webp",
    sizeClass: "w-28 sm:w-36 md:w-48",
    fx: "26vw",
    fy: "-24vh",
    fxMd: "25vw",
    fyMd: "-22vh",
    rotStart: "24deg",
    rotRest: "8deg",
    fxExit: "80vw",
    fyExit: "-70vh",
    delayMs: 530,
  },
  {
    id: "rice-bowl",
    label: "Harvest Basmati & Sona Masoori Rice",
    image: "/sites/farminix/intro-rice-bowl.webp",
    sizeClass: "w-28 sm:w-36 md:w-44",
    fx: "-26vw",
    fy: "24vh",
    fxMd: "-24vw",
    fyMd: "22vh",
    rotStart: "22deg",
    rotRest: "-7deg",
    fxExit: "-78vw",
    fyExit: "74vh",
    delayMs: 600,
  },
  {
    id: "masala-bowl",
    label: "Spiced Chilli & Masala",
    image: "/sites/farminix/intro-masala-bowl.webp",
    sizeClass: "w-28 sm:w-36 md:w-44",
    fx: "26vw",
    fy: "24vh",
    fxMd: "24vw",
    fyMd: "22vh",
    rotStart: "-24deg",
    rotRest: "7deg",
    fxExit: "80vw",
    fyExit: "74vh",
    delayMs: 670,
  },
];

let introPlayedThisLoad = false;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function OpeningSplash() {
  const [visible, setVisible] = useState(() => !introPlayedThisLoad);
  const [exiting, setExiting] = useState(false);
  const [reducedMotionFade, setReducedMotionFade] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const logoImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!visible) return;
    introPlayedThisLoad = true;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const fadeTimer = window.setTimeout(() => {
        setReducedMotionFade(true);
      }, 120);
      const doneTimer = window.setTimeout(() => {
        setVisible(false);
      }, 380);
      return () => {
        delete document.documentElement.dataset.introDocking;
        window.clearTimeout(fadeTimer);
        window.clearTimeout(doneTimer);
      };
    }

    let rafMaskId = 0;
    let rafCloseId = 0;
    let maskDelayTimer = 0;
    let finishTimer = 0;
    const exitStartMs = 1850;
    const maskLeadDelayMs = 110;
    const maskDurationMs = 640;
    const dockDurationMs = 760;

    const startExitTimer = window.setTimeout(() => {
      const logoImg = logoImgRef.current;
      const wordmark = wordmarkRef.current;
      const headerLogo = document.querySelector<HTMLElement>('[data-header-logo="true"]');

      if (logoImg && wordmark) {
        const fromRect = logoImg.getBoundingClientRect();
        const toRect = headerLogo?.getBoundingClientRect();

        let dx = -window.innerWidth * 0.36;
        let dy = -window.innerHeight * 0.42;
        let scale = 0.38;

        if (toRect && toRect.width > 0 && fromRect.width > 0) {
          dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
          dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
          scale = toRect.width / fromRect.width;
        }

        wordmark.style.setProperty("--logo-exit-x", `${dx.toFixed(2)}px`);
        wordmark.style.setProperty("--logo-exit-y", `${dy.toFixed(2)}px`);
        wordmark.style.setProperty("--logo-exit-scale", scale.toFixed(4));
      }

      document.documentElement.dataset.introDocking = "true";
      setExiting(true);

      maskDelayTimer = window.setTimeout(() => {
        const startTime = performance.now();

        const stepMask = (now: number) => {
          const raw = Math.min(1, (now - startTime) / maskDurationMs);
          const radiusPct = (easeInOutCubic(raw) * 128).toFixed(2);
          const featherPct = (Number(radiusPct) + 0.8).toFixed(2);
          const backdrop = backdropRef.current;
          if (backdrop) {
            const maskValue = `radial-gradient(circle, transparent ${radiusPct}%, black ${featherPct}%)`;
            backdrop.style.maskImage = maskValue;
            backdrop.style.webkitMaskImage = maskValue;
          }
          if (raw < 1) {
            rafMaskId = window.requestAnimationFrame(stepMask);
          }
        };

        rafMaskId = window.requestAnimationFrame(stepMask);
      }, maskLeadDelayMs);

      finishTimer = window.setTimeout(() => {
        delete document.documentElement.dataset.introDocking;
        rafCloseId = window.requestAnimationFrame(() => {
          setVisible(false);
        });
      }, dockDurationMs);
    }, exitStartMs);

    return () => {
      delete document.documentElement.dataset.introDocking;
      window.clearTimeout(startExitTimer);
      window.clearTimeout(maskDelayTimer);
      window.clearTimeout(finishTimer);
      if (rafMaskId) window.cancelAnimationFrame(rafMaskId);
      if (rafCloseId) window.cancelAnimationFrame(rafCloseId);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`farminix-intro ${exiting ? "is-exiting" : ""} ${
        reducedMotionFade ? "is-reduced-fading" : ""
      }`}
      aria-hidden="true"
    >
      <div
        ref={backdropRef}
        data-intro-backdrop="true"
        className="farminix-intro-backdrop"
      >
        <div
          className="farminix-intro-circle farminix-intro-circle-1"
          style={{ backgroundColor: "#ffd426" }}
        />
        <div
          className="farminix-intro-circle farminix-intro-circle-2"
          style={{ backgroundColor: "#138a44" }}
        />
        <div
          className="farminix-intro-circle farminix-intro-circle-3"
          style={{ backgroundColor: "#4f1891" }}
        />
        <div
          className="farminix-intro-circle farminix-intro-circle-4"
          style={{ backgroundColor: "#ffffff" }}
        />
      </div>

      <div className="farminix-intro-products">
        {INTRO_PRODUCTS.map((item) => {
          const itemVars = {
            "--fx": item.fx,
            "--fy": item.fy,
            "--fx-md": item.fxMd,
            "--fy-md": item.fyMd,
            "--rot-start": item.rotStart,
            "--rot-rest": item.rotRest,
            "--fx-exit": item.fxExit,
            "--fy-exit": item.fyExit,
            "--item-delay": `${item.delayMs}ms`,
          } as CSSProperties;

          return (
            <div
              key={item.id}
              data-intro-product={item.id}
              className="farminix-intro-product-slot"
              style={itemVars}
            >
              <div className="farminix-intro-product-card">
                <img
                  src={item.image}
                  alt={item.label}
                  loading="eager"
                  fetchPriority="high"
                  className={`${item.sizeClass} h-auto object-contain drop-shadow-[0_14px_24px_rgba(36,12,66,0.22)]`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div
        ref={wordmarkRef}
        className="farminix-intro-wordmark"
        data-intro-logo="true"
      >
        <div className="farminix-intro-logo-reveal">
          <img
            ref={logoImgRef}
            src="/sites/farminix/farminix_logo.webp"
            alt="Farminix"
            loading="eager"
            fetchPriority="high"
            className="farminix-intro-logo-img w-[210px] sm:w-[300px] md:w-[380px] h-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
}
