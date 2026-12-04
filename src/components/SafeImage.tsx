"use client";

import { useState } from "react";

/** ছবি লোড না হলে ভাঙা ছবির বদলে সুন্দর placeholder দেখায় */
export default function SafeImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-secondary text-primary font-bold ${className ?? ""}`}
        aria-label={alt}
        role="img"
      >
        <span className="text-3xl">{alt.trim().charAt(0) || "ত"}</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}
