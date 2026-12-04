import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { matchesQuery } from "@/lib/search";
import ProductCard from "@/components/ProductCard";
import type { PricePointWithProduct } from "@/lib/data";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 48;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string; page?: string };
}) {
  const q = searchParams.q ?? "";
  const category = searchParams.category ?? "";
  const page = Math.max(1, Number(searchParams.page ?? "1") || 1);

  const [all, categories] = await Promise.all([
    prisma.product.findMany({ select: { id: true, nameBn: true, category: true, unit: true }, orderBy: { id: "asc" } }),
    prisma.product.groupBy({ by: ["category"], _count: { id: true }, orderBy: { category: "asc" } }),
  ]);

  const filtered = all.filter(
    (p) => (!category || p.category === category) && matchesQuery(p.nameBn, p.category, q)
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // এই পেজের পণ্যগুলোর সর্বশেষ দাম
  const points = pageItems.length
    ? await prisma.pricePoint.findMany({
        where: { productId: { in: pageItems.map((p) => p.id) } },
        include: { product: true },
        orderBy: [{ snapshotDate: "desc" }, { id: "desc" }],
      })
    : [];
  const latestByProduct = new Map<number, PricePointWithProduct>();
  for (const pt of points) if (!latestByProduct.has(pt.productId)) latestByProduct.set(pt.productId, pt);

  const pageHref = (pg: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (pg > 1) params.set("page", String(pg));
    const s = params.toString();
    return s ? `/products?${s}` : "/products";
  };

  return (
    <div className="py-8">
      <h1 className="text-2xl font-bold text-ink">পণ্য ও বাজারদর</h1>
      <p className="mt-1 text-sm text-muted">
        মোট {filtered.length}টি পণ্য{q ? ` — "${q}" এর ফলাফল` : ""}। বাংলা, English বা morich-এর মতো রোমান বানানেও খুঁজতে পারেন।
      </p>

      <form className="mt-4 flex max-w-xl overflow-hidden rounded-full border border-secondary bg-white shadow-sm" action="/products">
        <input name="q" defaultValue={q} placeholder="পণ্য খুঁজুন…" className="w-full px-5 py-2.5 text-sm outline-none" />
        {category && <input type="hidden" name="category" value={category} />}
        <button className="shrink-0 bg-primary px-5 text-sm font-semibold text-white">খুঁজুন</button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={q ? `/products?q=${encodeURIComponent(q)}` : "/products"}
          className={`rounded-full px-3 py-1 text-sm font-medium ${!category ? "bg-primary text-white" : "bg-secondary/60 text-ink"}`}
        >
          সব বিভাগ
        </Link>
        {categories.map((c) => (
          <Link
            key={c.category}
            href={`/products?${new URLSearchParams({ ...(q ? { q } : {}), category: c.category }).toString()}`}
            className={`rounded-full px-3 py-1 text-sm font-medium ${category === c.category ? "bg-primary text-white" : "bg-secondary/60 text-ink"}`}
          >
            {c.category} ({c._count.id})
          </Link>
        ))}
      </div>

      {pageItems.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-secondary p-10 text-center text-muted">
          কোনো পণ্য পাওয়া যায়নি। অন্য নামে বা ইংরেজি বানানে চেষ্টা করুন।
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {pageItems.map((p) => (
            <ProductCard key={p.id} product={p as never} latest={latestByProduct.get(p.id) ?? null} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          {page > 1 && (
            <Link href={pageHref(page - 1)} className="rounded-full border border-secondary px-4 py-2 text-sm font-medium">
              ← আগের
            </Link>
          )}
          <span className="text-sm text-muted">
            পৃষ্ঠা {page} / {totalPages}
          </span>
          {page < totalPages && (
            <Link href={pageHref(page + 1)} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">
              আরও পণ্য দেখুন →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
