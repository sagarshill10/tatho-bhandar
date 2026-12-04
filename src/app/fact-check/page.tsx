import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const VERDICT_STYLE: Record<string, string> = {
  "সত্য": "bg-green-100 text-green-800",
  "মিথ্যা": "bg-red-100 text-priceUp",
  "বিভ্রান্তিকর": "bg-amber-100 text-amber-800",
  "আংশিক সত্য": "bg-yellow-100 text-yellow-800",
  "যাচাই করা যায়নি": "bg-gray-100 text-gray-700",
};

export default async function FactCheckPage() {
  const items = await prisma.factCheck.findMany({ orderBy: { checkedDate: "desc" } });
  return (
    <div className="py-8">
      <h1 className="text-2xl font-bold text-ink">ফ্যাক্ট-চেক</h1>
      <p className="mt-1 text-sm text-muted">
        রাজনৈতিক বক্তব্য ও প্রচারিত দাবির যাচাই — রায়, প্রমাণের সারসংক্ষেপ, সূত্র ও তারিখসহ। রাজনৈতিকভাবে নিরপেক্ষভাবে উপস্থাপন করা হয়।
      </p>
      <div className="mt-6 space-y-4">
        {items.map((f) => (
          <article key={f.id} className="rounded-3xl border border-secondary bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${VERDICT_STYLE[f.verdict] ?? "bg-gray-100 text-gray-700"}`}>
                {f.verdict}
              </span>
              <span className="text-sm text-muted">{f.speaker}</span>
              <span className="ml-auto text-xs text-muted">যাচাই: {f.checkedDate.toISOString().slice(0, 10)}</span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-ink">“{f.claim}”</h2>
            <p className="mt-2 leading-relaxed text-ink/85">{f.summary}</p>
            <p className="mt-3 text-sm text-muted">
              সূত্র:{" "}
              <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="text-primary underline">
                {f.sourceUrl}
              </a>
            </p>
          </article>
        ))}
        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-secondary p-10 text-center text-muted">
            এখনো কোনো ফ্যাক্ট-চেক যোগ হয়নি।
          </div>
        )}
      </div>
    </div>
  );
}
