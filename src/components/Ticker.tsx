"use client";

import Link from "next/link";
import { bnDigits, fmtDate, useLang } from "@/lib/i18n";
import { formatPrice } from "@/lib/data";
import type { PricePointWithProduct } from "@/lib/data";

/** উপরের ধীরগতির টিকার — শুধু সর্বশেষ হালনাগাদ পণ্যের দাম */
export default function Ticker({ items }: { items: PricePointWithProduct[] }) {
  const { lang } = useLang();
  if (!items.length) return null;
  const row = (keyPrefix: string) => (
    <div className="flex shrink-0 items-center" aria-hidden={keyPrefix === "b"}>
      {items.map((p) => (
        <Link
          key={`${keyPrefix}-${p.id}`}
          href={`/products/${p.productId}`}
          className="mx-5 inline-flex items-baseline gap-2 whitespace-nowrap hover:underline"
        >
          <span className="font-medium">{p.product.nameBn}</span>
          <span className="font-bold text-primary">
            ৳{bnDigits(formatPrice(p), lang)}
          </span>
          <span className="text-muted">/ {p.product.unit.replace("টাকা/", "")}</span>
          <span className="text-xs text-muted">({bnDigits(fmtDate(p.snapshotDate, lang), lang)})</span>
        </Link>
      ))}
    </div>
  );
  return (
    <div className="group relative overflow-hidden border-b border-secondary bg-lightbg py-1.5 text-[13.5px]">
      <div className="flex w-max animate-[ticker_160s_linear_infinite] group-hover:[animation-play-state:paused] group-active:[animation-play-state:paused]">
        {row("a")}
        {row("b")}
      </div>
      <style jsx>{`
        @keyframes ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
