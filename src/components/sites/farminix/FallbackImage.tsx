"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

interface FallbackImageProps extends Omit<ImageProps, "src" | "onError"> {
  src?: string;
  fallbackSrc?: string;
}

const DEFAULT_FALLBACK = "/sites/farminix/spices-fallback.webp";

/** Renders Next Image with resilient React fallback when dynamic/admin image URLs fail. */
export function FallbackImage({
  src,
  fallbackSrc = DEFAULT_FALLBACK,
  alt,
  ...props
}: FallbackImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const candidate = src?.trim() || "";
  const resolvedSrc = !candidate || failedSrc === candidate ? fallbackSrc : candidate;

  return (
    <Image
      {...props}
      src={resolvedSrc}
      alt={alt}
      onError={() => {
        if (candidate && resolvedSrc !== fallbackSrc) {
          setFailedSrc(candidate);
        }
      }}
    />
  );
}
