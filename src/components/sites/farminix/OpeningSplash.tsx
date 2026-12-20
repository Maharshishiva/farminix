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
  delayMs: number;
}

const INTRO_PRODUCTS: IntroProductItem[] = [
  {
    id: "rice-bag",
    label: "Farminix Family Choice Rice",
    image: "/sites/farminix/pack-rice-studio.webp",
    sizeClass: "w-20 sm:w-28 md:w-32",
    fx: "-28vw",
    fy: "-21vh",
    fxMd: "-24vw",
    fyMd: "-20vh",
    rotStart: "-14deg",
    rotRest: "-8deg",
    delayMs: 160,
  },
  {
    id: "chilly-powder",
    label: "Farminix Red Chilly Powder",
    image: "/sites/farminix/pack-chilly-powder.webp",
    sizeClass: "w-20 sm:w-28 md:w-32",
    fx: "28vw",
    fy: "-21vh",
    fxMd: "24vw",
    fyMd: "-20vh",
    rotStart: "14deg",
    rotRest: "7deg",
    delayMs: 190,
  },
  {
    id: "turmeric-powder",
    label: "Farminix Turmeric Powder",
    image: "/sites/farminix/pack-turmeric-powder.webp",
    sizeClass: "w-20 sm:w-28 md:w-32",
    fx: "-27vw",
    fy: "21vh",
    fxMd: "-23vw",
    fyMd: "20vh",
    rotStart: "12deg",
    rotRest: "-6deg",
    delayMs: 220,
  },
  {
    id: "cardamom-pod",
    label: "Farminix Cardamom Pod",
    image: "/sites/farminix/pack-cardamom-pod.webp",
    sizeClass: "w-20 sm:w-28 md:w-32",
    fx: "27vw",
    fy: "21vh",
    fxMd: "23vw",
    fyMd: "20vh",
    rotStart: "-12deg",
    rotRest: "6deg",
    delayMs: 250,
  },
];

let introPlayedThisLoad = false;

export function OpeningSplash() {
  const [visible, setVisible] = useState(() => !introPlayedThisLoad);
  const [exiting, setExiting] = useState(false);
  const [reducedMotionFade, setReducedMotionFade] = useState(false);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const logoImgRef = useRef<HTMLImageElement>(null);
  const exitStartedRef = useRef(false);
  const timersRef = useRef<{
    startExit: number;
    finishDock: number;
    hardStop: number;
  }>({
    startExit: 0,
    finishDock: 0,
    hardStop: 0,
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
      let scale = 0.4;

      if (toRect && toRect.width > 0 && fromRect.width > 0) {
        dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
        dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
        scale = toRect.width / fromRect.width;
      }

      wordmark.style.setProperty("--logo-exit-x", `${dx.toFixed(1)}px`);
      wordmark.style.setProperty("--logo-exit-y", `${dy.toFixed(1)}px`);
      wordmark.style.setProperty("--logo-exit-scale", scale.toFixed(3));
    }

    document.documentElement.dataset.introDocking = "true";
    setExiting(true);

    timersRef.current.finishDock = window.setTimeout(() => {
      delete document.documentElement.dataset.introDocking;
      setVisible(false);
    }, 280);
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
      const fadeTimer = window.setTimeout(() => setReducedMotionFade(true), 40);
      const doneTimer = window.setTimeout(() => setVisible(false), 180);
      return () => {
        delete document.documentElement.dataset.introDocking;
        window.clearTimeout(fadeTimer);
        window.clearTimeout(doneTimer);
      };
    }

    activeTimers.startExit = window.setTimeout(beginExit, 760);
    activeTimers.hardStop = window.setTimeout(() => {
      delete document.documentElement.dataset.introDocking;
      setVisible(false);
    }, 1400);

    return () => {
      delete document.documentElement.dataset.introDocking;
      if (activeTimers.startExit) window.clearTimeout(activeTimers.startExit);
      if (activeTimers.finishDock) window.clearTimeout(activeTimers.finishDock);
      if (activeTimers.hardStop) window.clearTimeout(activeTimers.hardStop);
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
      <div className="farminix-intro-backdrop" data-intro-backdrop="true">
        <div className="farminix-intro-circle farminix-intro-circle-1" />
        <div className="farminix-intro-circle farminix-intro-circle-2" />
        <div className="farminix-intro-circle farminix-intro-circle-3" />
        <div className="farminix-intro-circle farminix-intro-circle-4" />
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
            "--item-delay": `${item.delayMs}ms`,
          } as CSSProperties;

          return (
            <div
              key={item.id}
              data-intro-product={item.id}
              className="farminix-intro-product-slot"
              style={itemVars}
            >
              <Image
                src={item.image}
                alt={item.label}
                width={160}
                height={160}
                loading="eager"
                className={`${item.sizeClass} aspect-square rounded-2xl border-2 border-[#141210] bg-[#f5efe4] shadow-[3px_4px_0_#141210] object-cover`}
              />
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
            decoding="async"
            fetchPriority="high"
            className="farminix-intro-logo-img w-[190px] sm:w-[270px] md:w-[340px] h-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
}
