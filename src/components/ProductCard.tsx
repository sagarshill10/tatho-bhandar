"use client";

import Link from "next/link";
import SafeImage from "./SafeImage";
import { imageForProduct } from "@/lib/images";
import { bnDigits, fmtDate, useLang, useT } from "@/lib/i18n";
import { formatPrice } from "@/lib/data";
import type { PricePointWithProduct } from "@/lib/data";
import type { Product } from "@prisma/client";

export default function ProductCard({
  product,
  latest,
  changePct,
}: {
  product: Product;
  latest?: PricePointWithProduct | null;
  changePct?: number | null;
}) {
  const { lang } = useLang();
  const t = useT();
  return (
    <Link
      href={`/products/${product.id}`}
      className="group overflow-hidden rounded-2xl border border-secondary bg-white shadow-sm transition hover:shadow-md"
    >
      <SafeImage
        src={imageForProduct(product.nameBn, product.category)}
        alt={product.nameBn}
        className="h-24 w-full object-cover"
      />
      <div className="p-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{product.category}</p>
        <h3 className="mt-0.5 line-clamp-2 min-h-[2.6em] text-[15px] font-semibold leading-snug text-ink group-hover:text-primary">
          {product.nameBn}
        </h3>
        {latest ? (
          <>
            <p className="mt-1 text-xl font-bold text-primary">
              ৳{bnDigits(formatPrice(latest), lang)}
              <span className="ml-1 text-xs font-medium text-muted">/ {product.unit.replace("টাকা/", "")}</span>
            </p>
            <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
              <span>{bnDigits(fmtDate(latest.snapshotDate, lang), lang)}</span>
              {changePct != null && changePct !== 0 && (
                <span className={changePct > 0 ? "font-semibold text-priceUp" : "font-semibold text-primary"}>
                  {changePct > 0 ? "▲" : "▼"} {bnDigits(Math.abs(changePct).toFixed(1), lang)}%
                </span>
              )}
            </p>
          </>
        ) : (
          <p className="mt-1 text-sm text-muted">{t("noPriceYet")}</p>
        )}
      </div>
    </Link>
  );
}
