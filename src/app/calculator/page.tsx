import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/data";
import Calculator, { type CalcItem } from "@/components/Calculator";

export const dynamic = "force-dynamic";

export default async function CalculatorPage() {
  const points = await prisma.pricePoint.findMany({
    include: { product: true },
    orderBy: [{ snapshotDate: "desc" }, { id: "desc" }],
    take: 600,
  });
  const seen = new Set<number>();
  const items: CalcItem[] = [];
  for (const p of points) {
    if (seen.has(p.productId)) continue;
    seen.add(p.productId);
    items.push({
      id: p.productId,
      nameBn: p.product.nameBn,
      unit: p.product.unit,
      priceMid: (p.priceMin + p.priceMax) / 2,
      priceLabel: formatPrice(p),
      dateLabel: p.snapshotDate.toISOString().slice(0, 10),
    });
  }
  items.sort((a, b) => a.nameBn.localeCompare(b.nameBn, "bn"));

  return (
    <div className="py-8">
      <h1 className="text-2xl font-bold text-ink">পরিবারের বাজেট ক্যালকুলেটর</h1>
      <p className="mt-1 text-sm text-muted">
        যেসব পণ্যের যাচাইকৃত দাম আছে ({items.length}টি), শুধু সেগুলো দিয়েই হিসাব হয়।
      </p>
      <div className="mt-6">
        <Calculator items={items} />
      </div>
    </div>
  );
}
