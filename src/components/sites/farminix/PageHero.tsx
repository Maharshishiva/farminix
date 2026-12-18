"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Leaf } from "lucide-react";

export function PageHero({
  eyebrow,
  title,
  description,
  image = "/sites/farminix/home-farm-hero.webp",
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  children?: ReactNode;
}) {
  const router = useRouter();

  return (
    <header className="store-page-hero">
      <img
        className="store-page-hero-image"
        src={image}
        alt=""
        aria-hidden="true"
      />
      <div className="store-container store-page-hero-inner">
        <nav className="store-breadcrumb" aria-label="Breadcrumb">
          <button type="button" onClick={() => router.push("/")}>
            Home
          </button>
          <ChevronRight size={13} />
          <span>{eyebrow}</span>
        </nav>
        <span className="store-eyebrow">
          <Leaf size={15} />
          {eyebrow}
        </span>
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
    </header>
  );
}
