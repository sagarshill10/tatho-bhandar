import { prisma } from "./prisma";
import type { PricePoint, Product } from "@prisma/client";

export type PricePointWithProduct = PricePoint & { product: Product };

/** সবচেয়ে সম্প্রতি হালনাগাদ পণ্যগুলোর সর্বশেষ দাম (প্রতি পণ্যে একটি করে) */
export async function getLatestPrices(limit = 12): Promise<PricePointWithProduct[]> {
  const points = await prisma.pricePoint.findMany({
    include: { product: true },
    orderBy: [{ snapshotDate: "desc" }, { id: "desc" }],
    take: 400,
  });
  const seen = new Set<number>();
  const out: PricePointWithProduct[] = [];
  for (const p of points) {
    if (seen.has(p.productId)) continue;
    seen.add(p.productId);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

/** আগের দামের সঙ্গে তুলনা করে পরিবর্তন (%) — আগের point না থাকলে null */
export async function getChangePct(productId: number, current: PricePoint): Promise<number | null> {
  const prev = await prisma.pricePoint.findFirst({
    where: { productId, snapshotDate: { lt: current.snapshotDate } },
    orderBy: { snapshotDate: "desc" },
  });
  if (!prev) return null;
  const curMid = (current.priceMin + current.priceMax) / 2;
  const prevMid = (prev.priceMin + prev.priceMax) / 2;
  if (!prevMid) return null;
  return ((curMid - prevMid) / prevMid) * 100;
}

/** একটি পণ্যের বছরভিত্তিক সিরিজ (প্রতি বছরের সর্বশেষ point) */
export async function getYearlySeries(productId: number) {
  const points = await prisma.pricePoint.findMany({
    where: { productId },
    orderBy: { snapshotDate: "asc" },
  });
  const byYear = new Map<number, PricePoint>();
  for (const p of points) byYear.set(p.snapshotDate.getFullYear(), p);
  return [...byYear.entries()]
    .map(([year, p]) => ({ year, point: p }))
    .sort((a, b) => a.year - b.year);
}

export function formatPrice(p: { priceMin: number; priceMax: number }): string {
  const f = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  return p.priceMin === p.priceMax ? f(p.priceMin) : `${f(p.priceMin)}–${f(p.priceMax)}`;
}

/** সূচকের বাংলা নাম ও একক */
export const INDICATOR_META: Record<string, { bn: string; en: string; format: (v: number) => string }> = {
  gdp_growth: { bn: "জিডিপি প্রবৃদ্ধি", en: "GDP growth", format: (v) => `${v.toFixed(2)}%` },
  inflation: { bn: "মূল্যস্ফীতি", en: "Inflation", format: (v) => `${v.toFixed(2)}%` },
  gdp_per_capita: { bn: "মাথাপিছু জিডিপি", en: "GDP per capita", format: (v) => `$${Math.round(v).toLocaleString("en-US")}` },
  remittances_usd: { bn: "রেমিট্যান্স", en: "Remittances", format: (v) => `$${(v / 1e9).toFixed(2)} বিলিয়ন` },
  unemployment: { bn: "বেকারত্বের হার", en: "Unemployment", format: (v) => `${v.toFixed(2)}%` },
  min_wage: { bn: "ন্যূনতম মজুরি (মাসিক)", en: "Minimum wage (monthly)", format: (v) => `৳${Math.round(v).toLocaleString("en-US")}` },
};

/** World Bank সূচক কোড ↔ আমাদের কোড */
export const WB_CODES: Record<string, string> = {
  gdp_growth: "NY.GDP.MKTP.KD.ZG",
  inflation: "FP.CPI.TOTL.ZG",
  gdp_per_capita: "NY.GDP.PCAP.CD",
  remittances_usd: "BX.TRF.PWKR.CD.DT",
  unemployment: "SL.UEM.TOTL.ZS",
};

export const COUNTRIES = [
  { code: "BGD", bn: "বাংলাদেশ", en: "Bangladesh" },
  { code: "IND", bn: "ভারত", en: "India" },
  { code: "PAK", bn: "পাকিস্তান", en: "Pakistan" },
  { code: "LKA", bn: "শ্রীলঙ্কা", en: "Sri Lanka" },
  { code: "MMR", bn: "মিয়ানমার", en: "Myanmar" },
  { code: "NPL", bn: "নেপাল", en: "Nepal" },
  { code: "BTN", bn: "ভুটান", en: "Bhutan" },
];
