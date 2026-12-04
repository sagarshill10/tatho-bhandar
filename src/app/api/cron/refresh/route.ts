import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { COUNTRIES, WB_CODES } from "@/lib/data";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * প্রতি ২ ঘণ্টার অটো-আপডেট (Vercel Cron → vercel.json)।
 *
 * নিয়ম (মূল সাইটের মতোই):
 *  - শুধু যাচাইকৃত সূত্র: World Bank Open API + কৃষি বিপণন অধিদপ্তর (DAM) দৈনিক বাজারদর।
 *  - সূত্রে নতুন/বদলানো মান থাকলেই কেবল সংরক্ষণ হয়; নতুন কিছু না থাকলে পুরনো যাচাইকৃত মানই থাকে।
 *  - কোনো মান বানানো হয় না; পার্সিং নিশ্চিত না হলে সেই সারি বাদ যায়।
 *  - ব্যর্থ আপডেট কখনো ভালো ডেটা মুছে ফেলে না।
 *
 * সুরক্ষা: Vercel Cron স্বয়ংক্রিয়ভাবে `Authorization: Bearer <CRON_SECRET>` পাঠায়।
 */

const COUNTRY_NAMES: Record<string, string> = Object.fromEntries(COUNTRIES.map((c) => [c.code, c.bn]));

type WBRow = {
  country: { id: string };
  date: string;
  value: number | null;
};

async function fetchWB(indicator: string): Promise<WBRow[]> {
  const countries = COUNTRIES.map((c) => c.code).join(";");
  const url = `https://api.worldbank.org/v2/country/${countries}/indicator/${indicator}?format=json&per_page=400&date=2010:2030`;
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`World Bank ${indicator}: HTTP ${res.status}`);
  const json = (await res.json()) as [unknown, WBRow[] | null];
  return Array.isArray(json[1]) ? json[1] : [];
}

async function refreshWorldBank(): Promise<number> {
  let changed = 0;
  for (const [ourCode, wbCode] of Object.entries(WB_CODES)) {
    const rows = await fetchWB(wbCode);
    for (const row of rows) {
      if (row.value == null) continue;
      const year = Number(row.date);
      if (!Number.isInteger(year)) continue;
      const countryCode = row.country.id;
      const existing = await prisma.countryIndicator.findUnique({
        where: { countryCode_indicatorCode_year: { countryCode, indicatorCode: ourCode, year } },
      });
      if (!existing || Math.abs(existing.value - row.value) > 1e-9) {
        await prisma.countryIndicator.upsert({
          where: { countryCode_indicatorCode_year: { countryCode, indicatorCode: ourCode, year } },
          create: {
            countryCode,
            countryNameBn: COUNTRY_NAMES[countryCode] ?? countryCode,
            indicatorCode: ourCode,
            year,
            value: row.value,
          },
          update: { value: row.value },
        });
        changed++;
      }
      if (countryCode === "BGD") {
        const ex = await prisma.indicator.findUnique({ where: { code_year: { code: ourCode, year } } });
        if (!ex || Math.abs(ex.value - row.value) > 1e-9) {
          await prisma.indicator.upsert({
            where: { code_year: { code: ourCode, year } },
            create: { code: ourCode, year, value: row.value },
            update: { value: row.value },
          });
          changed++;
        }
      }
    }
  }
  return changed;
}

/**
 * DAM দৈনিক বাজারদর — রক্ষণশীল পার্সার।
 * DAM_PRICE_URL env দেওয়া থাকলে সেই পেজ থেকে টেবিল পড়া হয়; শুধু সেই সারিই নেওয়া হয়
 * যেখানে আমাদের ক্যাটালগের হুবহু পণ্যের নাম ও দুটি সংখ্যা (সর্বনিম্ন–সর্বোচ্চ) স্পষ্ট মেলে।
 * কিছু নিশ্চিতভাবে না মিললে কিছুই সংরক্ষণ হয় না — পুরনো যাচাইকৃত দামই থাকে।
 */
async function refreshDAM(): Promise<number> {
  const pageUrl = process.env.DAM_PRICE_URL;
  if (!pageUrl) return 0;
  const res = await fetch(pageUrl, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`DAM: HTTP ${res.status}`);
  const html = await res.text();

  const products = await prisma.product.findMany({ select: { id: true, nameBn: true, unit: true } });
  const today = new Date();
  const dateOnly = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  let changed = 0;

  // টেবিলের সারি ধরে খোঁজা: <tr>…</tr>
  const rows = html.match(/<tr[\s\S]*?<\/tr>/gi) ?? [];
  for (const rowHtml of rows) {
    const text = rowHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const product = products.find((p) => text.includes(p.nameBn));
    if (!product) continue;
    const nums = (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 0 && n < 100000);
    if (nums.length < 2) continue;
    const priceMin = Math.min(nums[nums.length - 2], nums[nums.length - 1]);
    const priceMax = Math.max(nums[nums.length - 2], nums[nums.length - 1]);
    const label = "কৃষি বিপণন অধিদপ্তর (DAM) দৈনিক বাজারদর";
    const existing = await prisma.pricePoint.findFirst({
      where: { productId: product.id, snapshotDate: dateOnly, sourceLabel: label },
    });
    if (existing && existing.priceMin === priceMin && existing.priceMax === priceMax) continue;
    await prisma.pricePoint.upsert({
      where: {
        productId_snapshotDate_sourceLabel_region: {
          productId: product.id,
          snapshotDate: dateOnly,
          sourceLabel: label,
          region: "ঢাকা",
        },
      },
      create: {
        productId: product.id,
        priceMin,
        priceMax,
        region: "ঢাকা",
        snapshotDate: dateOnly,
        sourceLabel: label,
        sourceUrl: pageUrl,
      },
      update: { priceMin, priceMax, sourceUrl: pageUrl },
    });
    changed++;
  }
  return changed;
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const results: Record<string, unknown> = {};
  let totalChanged = 0;

  try {
    const n = await refreshWorldBank();
    results.worldBank = { changed: n };
    totalChanged += n;
    await prisma.refreshLog.create({ data: { source: "worldbank", changed: n } });
  } catch (e) {
    results.worldBank = { error: e instanceof Error ? e.message : String(e) };
    await prisma.refreshLog.create({ data: { source: "worldbank", changed: 0, note: String(e) } }).catch(() => {});
  }

  try {
    const n = await refreshDAM();
    results.dam = { changed: n, note: process.env.DAM_PRICE_URL ? undefined : "DAM_PRICE_URL সেট করা নেই — DAM ধাপ বাদ" };
    totalChanged += n;
    await prisma.refreshLog.create({ data: { source: "dam", changed: n } });
  } catch (e) {
    results.dam = { error: e instanceof Error ? e.message : String(e) };
    await prisma.refreshLog.create({ data: { source: "dam", changed: 0, note: String(e) } }).catch(() => {});
  }

  return NextResponse.json({ ok: true, ranAt: new Date().toISOString(), totalChanged, results });
}
