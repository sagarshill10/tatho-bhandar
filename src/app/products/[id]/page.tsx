import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice, getYearlySeries } from "@/lib/data";
import { imageForProduct } from "@/lib/images";
import SafeImage from "@/components/SafeImage";
import ProductCard from "@/components/ProductCard";
import PriceChart from "@/components/PriceChart";
import type { PricePointWithProduct } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();

  const [points, series, related] = await Promise.all([
    prisma.pricePoint.findMany({ where: { productId: id }, orderBy: { snapshotDate: "desc" } }),
    getYearlySeries(id),
    prisma.product.findMany({ where: { category: product.category, id: { not: id } }, take: 8, orderBy: { id: "asc" } }),
  ]);

  const latest = points[0] ?? null;
  const chartSeries = series.map((s) => ({ year: s.year, value: (s.point.priceMin + s.point.priceMax) / 2 }));
  const highest = series.length ? series.reduce((a, b) => ((a.point.priceMin + a.point.priceMax) / 2 > (b.point.priceMin + b.point.priceMax) / 2 ? a : b)) : null;
  const lowest = series.length ? series.reduce((a, b) => ((a.point.priceMin + a.point.priceMax) / 2 < (b.point.priceMin + b.point.priceMax) / 2 ? a : b)) : null;

  const relatedPoints = related.length
    ? await prisma.pricePoint.findMany({
        where: { productId: { in: related.map((r) => r.id) } },
        include: { product: true },
        orderBy: [{ snapshotDate: "desc" }, { id: "desc" }],
      })
    : [];
  const relatedLatest = new Map<number, PricePointWithProduct>();
  for (const pt of relatedPoints) if (!relatedLatest.has(pt.productId)) relatedLatest.set(pt.productId, pt);

  return (
    <div className="py-8">
      <nav className="text-sm text-muted">
        <Link href="/" className="hover:text-primary">হোম</Link> {" / "}
        <Link href="/products" className="hover:text-primary">পণ্য</Link> {" / "}
        <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-primary">
          {product.category}
        </Link>{" "}
        / <span className="text-ink">{product.nameBn}</span>
      </nav>

      <div className="mt-5 grid gap-8 md:grid-cols-[320px_1fr]">
        <div>
          <div className="overflow-hidden rounded-3xl border border-secondary">
            <SafeImage src={imageForProduct(product.nameBn, product.category)} alt={product.nameBn} className="aspect-[4/3] w-full object-cover" />
          </div>
          <p className="mt-2 text-xs text-muted">বিভাগ: {product.category}</p>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-ink">{product.nameBn}</h1>
          {latest ? (
            <div className="mt-4 rounded-2xl bg-lightbg p-5">
              <p className="text-sm text-muted">সর্বশেষ যাচাইকৃত দাম · {latest.region}</p>
              <p className="mt-1 text-4xl font-bold text-primary">
                ৳{formatPrice(latest)}
                <span className="ml-2 text-base font-medium text-muted">/ {product.unit.replace("টাকা/", "")}</span>
              </p>
              <p className="mt-2 text-xs text-muted">
                সূত্র:{" "}
                {latest.sourceUrl ? (
                  <a href={latest.sourceUrl} target="_blank" rel="noreferrer" className="underline">
                    {latest.sourceLabel}
                  </a>
                ) : (
                  latest.sourceLabel
                )}{" "}
                · তারিখ: {latest.snapshotDate.toISOString().slice(0, 10)}
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-secondary p-5 text-muted">
              এই পণ্যের যাচাইকৃত দাম এখনো যোগ হয়নি। যাচাই ছাড়া কোনো দাম প্রকাশ করা হয় না — নির্ভরযোগ্য সূত্রে দাম পেলেই এখানে সূত্র ও তারিখসহ যোগ হবে।
            </div>
          )}

          {highest && lowest && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-secondary p-4">
                <p className="text-xs text-muted">সবচেয়ে বেশি দামের বছর</p>
                <p className="mt-1 text-xl font-bold text-priceUp">
                  {highest.year} · ৳{formatPrice(highest.point)}
                </p>
              </div>
              <div className="rounded-2xl border border-secondary p-4">
                <p className="text-xs text-muted">সবচেয়ে কম দামের বছর</p>
                <p className="mt-1 text-xl font-bold text-primary">
                  {lowest.year} · ৳{formatPrice(lowest.point)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {series.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-ink">বছরভিত্তিক দাম (২০১৭–২০২৬)</h2>
          <div className="mt-4 rounded-3xl border border-secondary bg-white p-4 sm:p-6">
            <PriceChart series={chartSeries} />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-secondary text-left text-muted">
                    <th className="py-2 pr-3 font-medium">বছর</th>
                    <th className="py-2 pr-3 font-medium">দাম ({product.unit})</th>
                    <th className="py-2 pr-3 font-medium">এলাকা</th>
                    <th className="py-2 pr-3 font-medium">তারিখ</th>
                    <th className="py-2 font-medium">সূত্র</th>
                  </tr>
                </thead>
                <tbody>
                  {[...series].reverse().map(({ year, point }) => (
                    <tr key={year} className="border-b border-secondary/60 last:border-0">
                      <td className="py-2 pr-3 font-semibold">{year}</td>
                      <td className="py-2 pr-3">৳{formatPrice(point)}</td>
                      <td className="py-2 pr-3">{point.region}</td>
                      <td className="py-2 pr-3">{point.snapshotDate.toISOString().slice(0, 10)}</td>
                      <td className="py-2">
                        {point.sourceUrl ? (
                          <a href={point.sourceUrl} target="_blank" rel="noreferrer" className="text-primary underline">
                            {point.sourceLabel}
                          </a>
                        ) : (
                          point.sourceLabel
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {points.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-bold text-ink">সব যাচাইকৃত দামের রেকর্ড</h2>
          <div className="mt-3 divide-y divide-secondary rounded-3xl border border-secondary bg-white">
            {points.map((p) => (
              <div key={p.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-3 text-sm">
                <span className="font-bold text-primary">৳{formatPrice(p)}</span>
                <span className="text-muted">{p.region}</span>
                <span className="text-muted">{p.snapshotDate.toISOString().slice(0, 10)}</span>
                <span className="ml-auto text-muted">
                  {p.sourceUrl ? (
                    <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="underline">
                      {p.sourceLabel}
                    </a>
                  ) : (
                    p.sourceLabel
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-ink">সম্পর্কিত পণ্য</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} latest={relatedLatest.get(r.id) ?? null} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
