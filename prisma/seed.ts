/**
 * প্রাথমিক seed — Muse ড্যাশবোর্ড থেকে এক্সট্র্যাক্ট করা যাচাইকৃত ডেটা (prisma/data.json)।
 * কোনো ডেটা বানানো হয়নি: যা মূল সাইটে ছিল হুবহু তাই বসে; যা ছিল না তা খালি থাকে।
 *
 * নিরাপত্তা: ডাটাবেজে ইতিমধ্যে পণ্য থাকলে seed কিছুই করে না (দ্বিতীয়বার চালালে ডেটা মুছবে না)।
 * চালান:  npm run db:setup   (db push + seed)   অথবা   npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import data from "./data.json";

const prisma = new PrismaClient();

type SeedData = typeof data;

async function main() {
  const d = data as SeedData;
  const existing = await prisma.product.count();
  if (existing > 0) {
    console.log(`ইতিমধ্যে ${existing}টি পণ্য আছে — seed বাদ দেওয়া হলো (ডেটা অপরিবর্তিত)।`);
    return;
  }

  console.log("Seed শুরু হচ্ছে…");

  await prisma.product.createMany({
    data: d.products.map((p) => ({
      id: p.id,
      nameBn: p.nameBn,
      category: p.category,
      unit: p.unit,
    })),
  });
  console.log(`products: ${d.products.length}`);

  await prisma.pricePoint.createMany({
    data: d.pricePoints.map((pp) => ({
      id: pp.id,
      productId: pp.productId,
      priceMin: pp.priceMin,
      priceMax: pp.priceMax,
      region: pp.region,
      snapshotDate: new Date(pp.snapshotDate),
      sourceLabel: pp.sourceLabel,
      sourceUrl: pp.sourceUrl ?? null,
    })),
    skipDuplicates: true,
  });
  console.log(`price_points: ${d.pricePoints.length}`);

  await prisma.indicator.createMany({
    data: d.indicators.map((i) => ({ code: i.code, year: i.year, value: i.value })),
    skipDuplicates: true,
  });
  console.log(`indicators: ${d.indicators.length}`);

  await prisma.countryIndicator.createMany({
    data: d.countryIndicators.map((c) => ({
      countryCode: c.countryCode,
      countryNameBn: c.countryNameBn,
      indicatorCode: c.indicatorCode,
      year: c.year,
      value: c.value,
    })),
    skipDuplicates: true,
  });
  console.log(`country_indicators: ${d.countryIndicators.length}`);

  await prisma.factCheck.createMany({
    data: d.factChecks.map((f) => ({
      id: f.id,
      claim: f.claim,
      speaker: f.speaker,
      verdict: f.verdict,
      summary: f.summary,
      sourceUrl: f.sourceUrl,
      checkedDate: new Date(f.checkedDate),
    })),
    skipDuplicates: true,
  });
  console.log(`fact_checks: ${d.factChecks.length}`);

  for (const poll of d.polls) {
    await prisma.poll.create({
      data: {
        id: poll.id,
        question: poll.question,
        options: {
          create: poll.options.map((o) => ({ id: o.id, label: o.label, votes: o.votes })),
        },
      },
    });
  }
  console.log(`polls: ${d.polls.length} (options: ${d.polls.reduce((a, p) => a + p.options.length, 0)})`);

  await prisma.newsItem.createMany({
    data: d.newsItems.map((n) => ({
      id: n.id,
      title: n.title,
      url: n.url,
      tag: n.tag,
      itemDate: new Date(n.itemDate),
    })),
    skipDuplicates: true,
  });
  console.log(`news_items: ${d.newsItems.length}`);

  console.log("Seed সম্পূর্ণ।");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
