"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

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
    label: "Farminix Family Choice Rice",
    image: "/sites/farminix/farminix_rice_front.webp",
    sizeClass: "w-24 sm:w-32 md:w-40",
    fx: "-27vw",
    fy: "-23vh",
    fxMd: "-25vw",
    fyMd: "-22vh",
    rotStart: "-24deg",
    rotRest: "-10deg",
    fxExit: "-74vw",
    fyExit: "-68vh",
    delayMs: 180,
  },
  {
    id: "chilly-powder",
    label: "Farminix Red Chilly Powder",
    image: "/sites/farminix/pack-chilly-powder.webp",
    sizeClass: "w-24 sm:w-32 md:w-40",
    fx: "26vw",
    fy: "-23vh",
    fxMd: "25vw",
    fyMd: "-22vh",
    rotStart: "22deg",
    rotRest: "8deg",
    fxExit: "76vw",
    fyExit: "-66vh",
    delayMs: 220,
  },
  {
    id: "turmeric-powder",
    label: "Farminix Turmeric Powder",
    image: "/sites/farminix/pack-turmeric-powder.webp",
    sizeClass: "w-24 sm:w-32 md:w-40",
    fx: "-26vw",
    fy: "23vh",
    fxMd: "-24vw",
    fyMd: "22vh",
    rotStart: "20deg",
    rotRest: "-7deg",
    fxExit: "-74vw",
    fyExit: "70vh",
    delayMs: 260,
  },
  {
    id: "cardamom-pod",
    label: "Farminix Cardamom Pod",
    image: "/sites/farminix/pack-cardamom-pod.webp",
    sizeClass: "w-24 sm:w-32 md:w-40",
    fx: "26vw",
    fy: "23vh",
    fxMd: "24vw",
    fyMd: "22vh",
    rotStart: "-22deg",
    rotRest: "7deg",
    fxExit: "76vw",
    fyExit: "70vh",
    delayMs: 300,
  },
];

let introPlayedThisLoad = false;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function OpeningSplash() {
  const [visible, setVisible] = useState(() => !introPlayedThisLoad);
  const [exiting, setExiting] = useState(false);
  const [reducedMotionFade, setReducedMotionFade] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const logoImgRef = useRef<HTMLImageElement>(null);
  const exitStartedRef = useRef(false);
  const timersRef = useRef<{
    startExit: number;
    finishDock: number;
    hardStop: number;
    rafMask: number;
    rafClose: number;
  }>({
    startExit: 0,
    finishDock: 0,
    hardStop: 0,
    rafMask: 0,
    rafClose: 0,
  });

  const beginExit = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    if (timersRef.current.startExit) {
      window.clearTimeout(timersRef.current.startExit);
    }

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

    const maskDurationMs = 400;
    const dockDurationMs = 450;
    const startTime = performance.now();

    const stepMask = (now: number) => {
      const raw = Math.min(1, (now - startTime) / maskDurationMs);
      const eased = easeOutCubic(raw);
      const radiusPct = (6 + eased * 124).toFixed(1);
      const featherPct = (Number(radiusPct) + 2.5).toFixed(1);
      const backdrop = backdropRef.current;
      if (backdrop) {
        const maskValue = `radial-gradient(circle, transparent ${radiusPct}%, black ${featherPct}%)`;
        backdrop.style.maskImage = maskValue;
        backdrop.style.webkitMaskImage = maskValue;
        if (raw > 0.72) {
          backdrop.style.opacity = Math.max(0, 1 - (raw - 0.72) / 0.28).toFixed(2);
        }
      }
      if (raw < 1) {
        timersRef.current.rafMask = window.requestAnimationFrame(stepMask);
      }
    };

    timersRef.current.rafMask = window.requestAnimationFrame(stepMask);

    timersRef.current.finishDock = window.setTimeout(() => {
      delete document.documentElement.dataset.introDocking;
      timersRef.current.rafClose = window.requestAnimationFrame(() => {
        setVisible(false);
      });
    }, dockDurationMs);
  }, []);

  useEffect(() => {
    if (!visible) return;
    introPlayedThisLoad = true;
    const activeTimers = timersRef.current;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const fadeTimer = window.setTimeout(() => {
        setReducedMotionFade(true);
      }, 90);
      const doneTimer = window.setTimeout(() => {
        setVisible(false);
      }, 280);
      return () => {
        delete document.documentElement.dataset.introDocking;
        window.clearTimeout(fadeTimer);
        window.clearTimeout(doneTimer);
      };
    }

    activeTimers.startExit = window.setTimeout(beginExit, 880);
    activeTimers.hardStop = window.setTimeout(() => {
      delete document.documentElement.dataset.introDocking;
      setVisible(false);
    }, 2000);

    return () => {
      delete document.documentElement.dataset.introDocking;
      if (activeTimers.startExit) window.clearTimeout(activeTimers.startExit);
      if (activeTimers.finishDock) window.clearTimeout(activeTimers.finishDock);
      if (activeTimers.hardStop) window.clearTimeout(activeTimers.hardStop);
      if (activeTimers.rafMask) window.cancelAnimationFrame(activeTimers.rafMask);
      if (activeTimers.rafClose) window.cancelAnimationFrame(activeTimers.rafClose);
    };
  }, [beginExit, visible]);

  if (!visible) return null;

  return (
    <div
      className={`farminix-intro ${exiting ? "is-exiting" : ""} ${
        reducedMotionFade ? "is-reduced-fading" : ""
      }`}
      onClick={beginExit}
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
                <Image
                  src={item.image}
                  alt={item.label}
                  width={400}
                  height={400}
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  className={`${item.sizeClass} farminix-intro-cutout-img aspect-square rounded-2xl border-2 border-[#141210] bg-[#f5efe4] shadow-[4px_5px_0_#141210] ${
                    item.id === "rice-bag" ? "object-contain p-1.5" : "object-cover"
                  }`}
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
          <Image
            ref={logoImgRef}
            src="/sites/farminix/farminix_logo.webp"
            alt="Farminix"
            width={1141}
            height={325}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="farminix-intro-logo-img w-[210px] sm:w-[300px] md:w-[380px] h-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
}
