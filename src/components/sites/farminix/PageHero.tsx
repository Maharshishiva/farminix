"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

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
      <Image
        className="store-page-hero-image"
        src={image}
        alt=""
        width={1676}
        height={939}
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
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
    </header>
  );
}
