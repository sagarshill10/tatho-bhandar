import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getChangePct, getLatestPrices, INDICATOR_META } from "@/lib/data";
import { HERO_IMAGE } from "@/lib/images";
import ProductCard from "@/components/ProductCard";
import PollCard from "@/components/PollCard";
import SafeImage from "@/components/SafeImage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [latest, categories, indicators, factChecks, news, poll] = await Promise.all([
    getLatestPrices(8),
    prisma.product.groupBy({ by: ["category"], _count: { id: true }, orderBy: { _count: { id: "desc" } } }),
    prisma.indicator.findMany({ orderBy: [{ code: "asc" }, { year: "desc" }] }),
    prisma.factCheck.findMany({ orderBy: { checkedDate: "desc" }, take: 3 }),
    prisma.newsItem.findMany({ orderBy: [{ itemDate: "desc" }, { id: "desc" }], take: 10 }),
    prisma.poll.findFirst({ include: { options: { orderBy: { id: "asc" } } } }),
  ]);

  const latestByCode = new Map<string, (typeof indicators)[number]>();
  for (const ind of indicators) if (!latestByCode.has(ind.code)) latestByCode.set(ind.code, ind);
  const snapshotCodes = ["gdp_per_capita", "unemployment", "remittances_usd", "min_wage", "gdp_growth", "inflation"];

  const cards = await Promise.all(
    latest.map(async (p) => ({ product: p.product, latest: p, changePct: await getChangePct(p.productId, p) }))
  );

  return (
    <div>
      {/* হিরো — ডানদিকে খিলান-ফ্রেমে পরিবারের ছবি */}
      <section className="relative overflow-hidden rounded-b-[2.5rem] bg-gradient-to-b from-secondary/70 to-white px-2 pb-10 pt-10 sm:px-6">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary shadow-sm">
              সঠিক তথ্য, সচেতন বাংলাদেশ
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-snug text-ink sm:text-[2.6rem] sm:leading-[1.25]">
              বাংলাদেশের দাম, অর্থনীতি ও উন্নয়নের <span className="text-primary">বিশ্বস্ত তথ্যভান্ডার</span>
            </h1>
            <p className="mt-3 max-w-lg text-muted">
              এক জায়গায় জানুন — আজকের বাজারদর থেকে দেশের সার্বিক অবস্থা পর্যন্ত। আগে দাম কত ছিল, এখন কত, কেন বদলাল — প্রতিটি তথ্য সূত্র ও তারিখসহ।
            </p>
            <form action="/products" className="mt-6 flex max-w-lg overflow-hidden rounded-full border border-secondary bg-white shadow-sm">
              <input
                name="q"
                placeholder="পণ্য, সেবা বা তথ্য খুঁজুন…"
                className="w-full px-5 py-3 text-sm outline-none"
              />
              <button className="shrink-0 bg-primary px-6 text-sm font-semibold text-white">খুঁজুন</button>
            </form>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-3 rounded-t-[999px] rounded-b-[2rem] border-2 border-primary/25" />
            <div className="overflow-hidden rounded-t-[999px] rounded-b-[2rem]">
              <SafeImage src={HERO_IMAGE} alt="বাংলাদেশের বাজার" className="aspect-[4/5] w-full object-cover sm:aspect-[5/5]" />
            </div>
            <p className="mt-3 text-center text-xs text-muted">ছবি: বাংলাদেশের সবজি বাজার</p>
          </div>
        </div>
      </section>

      {/* আজকের বাজার */}
      <section className="mt-10 rounded-3xl bg-lightbg p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-ink">সর্বশেষ যাচাইকৃত বাজারদর</h2>
          <Link href="/products" className="text-sm font-semibold text-primary hover:underline">
            সব দেখুন →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cards.map((c) => (
            <ProductCard key={c.product.id} product={c.product} latest={c.latest} changePct={c.changePct} />
          ))}
        </div>
      </section>

      {/* অর্থনীতির ঝলক — শুধু সংখ্যা, কোনো গ্রাফ নয় */}
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-ink">অর্থনীতির ঝলক</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {snapshotCodes.map((code) => {
            const ind = latestByCode.get(code);
            const meta = INDICATOR_META[code];
            if (!ind || !meta) return null;
            return (
              <Link key={code} href="/economy" className="rounded-2xl border border-secondary bg-white p-5 shadow-sm transition hover:shadow-md">
                <p className="text-sm text-muted">{meta.bn}</p>
                <p className="mt-1 text-3xl font-bold text-primary">{meta.format(ind.value)}</p>
                <p className="mt-1 text-xs text-muted">সাল: {ind.year} · সূত্র: World Bank</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* বিভাগসমূহ */}
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-ink">বিভাগসমূহ</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.category}
              href={`/products?category=${encodeURIComponent(c.category)}`}
              className="rounded-2xl bg-secondary/60 p-4 transition hover:bg-secondary"
            >
              <p className="font-semibold text-ink">{c.category}</p>
              <p className="text-sm text-muted">{c._count.id}টি পণ্য</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* ফ্যাক্ট-চেক */}
        <section className="rounded-3xl border border-secondary bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </span>
            <h2 className="text-xl font-bold text-ink">ফ্যাক্ট-চেক</h2>
          </div>
          <div className="mt-4 space-y-4">
            {factChecks.map((f) => (
              <div key={f.id} className="border-b border-secondary pb-3 last:border-0">
                <p className="font-medium text-ink">{f.claim}</p>
                <p className="mt-1 text-sm">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${f.verdict === "মিথ্যা" ? "bg-red-100 text-priceUp" : "bg-amber-100 text-amber-700"}`}>
                    {f.verdict}
                  </span>{" "}
                  <span className="text-muted">{f.speaker}</span>
                </p>
              </div>
            ))}
          </div>
          <Link href="/fact-check" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
            সব ফ্যাক্ট-চেক দেখুন →
          </Link>
        </section>

        {/* জনমত জরিপ */}
        <section>
          {poll && (
            <PollCard
              poll={{
                id: poll.id,
                question: poll.question,
                options: poll.options.map((o) => ({ id: o.id, label: o.label, votes: o.votes })),
              }}
            />
          )}
          <Link href="/polls" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
            সব জরিপ দেখুন →
          </Link>
        </section>
      </div>

      {/* সর্বশেষ ১০টি আপডেট */}
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-ink">সর্বশেষ আপডেট</h2>
        <div className="divide-y divide-secondary rounded-3xl border border-secondary bg-white">
          {news.map((n) => (
            <a key={n.id} href={n.url} target="_blank" rel="noreferrer" className="flex items-baseline gap-3 px-5 py-3.5 hover:bg-lightbg">
              <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">{n.tag}</span>
              <span className="font-medium text-ink">{n.title}</span>
              <span className="ml-auto shrink-0 text-xs text-muted">{n.itemDate.toISOString().slice(0, 10)}</span>
            </a>
          ))}
        </div>
      </section>

      {/* ক্যালকুলেটর */}
      <section className="mt-10 rounded-3xl bg-primary p-6 text-white sm:p-8">
        <h2 className="text-2xl font-bold">আপনার পরিবারের মাসিক বাজার খরচ কত?</h2>
        <p className="mt-2 max-w-xl text-white/85">
          যাচাইকৃত সর্বশেষ দাম দিয়ে হিসাব করুন — কোন পণ্যে কত খরচ হচ্ছে, আগের চেয়ে বাড়ল না কমল।
        </p>
        <Link href="/calculator" className="mt-4 inline-block rounded-full bg-white px-6 py-2.5 font-semibold text-primary">
          ক্যালকুলেটর খুলুন
        </Link>
      </section>

      {/* দেশ তুলনা */}
      <section className="mt-10 text-center">
        <h2 className="text-xl font-bold text-ink">প্রতিবেশী দেশের সঙ্গে তুলনা</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
          বাংলাদেশ · ভারত · পাকিস্তান · শ্রীলঙ্কা · মিয়ানমার · নেপাল · ভুটান — সূচকভিত্তিক তুলনা দেখুন।
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-3xl" aria-hidden="true">
          <span>🇧🇩</span><span>🇮🇳</span><span>🇵🇰</span><span>🇱🇰</span><span>🇲🇲</span><span>🇳🇵</span><span>🇧🇹</span>
        </div>
        <Link href="/economy" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
          বিস্তারিত তুলনা →
        </Link>
      </section>
    </div>
  );
}
