"use client";

import { useMemo, useState } from "react";
import { bnDigits, useLang } from "@/lib/i18n";

export type CalcItem = {
  id: number;
  nameBn: string;
  unit: string;
  priceMid: number;
  priceLabel: string;
  dateLabel: string;
};

/** পরিবারের মাসিক বাজার-খরচ ক্যালকুলেটর — যাচাইকৃত সর্বশেষ দাম দিয়ে */
export default function Calculator({ items }: { items: CalcItem[] }) {
  const { lang } = useLang();
  const [qty, setQty] = useState<Record<number, number>>({});
  const [filter, setFilter] = useState("");

  const shown = useMemo(
    () => items.filter((i) => !filter || i.nameBn.includes(filter)).slice(0, 60),
    [items, filter]
  );
  const chosen = items.filter((i) => (qty[i.id] ?? 0) > 0);
  const total = chosen.reduce((a, i) => a + i.priceMid * (qty[i.id] ?? 0), 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="পণ্য খুঁজুন…"
          className="w-full max-w-md rounded-full border border-secondary bg-white px-5 py-2.5 text-sm outline-none focus:border-primary"
        />
        <div className="mt-4 divide-y divide-secondary rounded-3xl border border-secondary bg-white">
          {shown.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{i.nameBn}</p>
                <p className="text-xs text-muted">
                  ৳{i.priceLabel} / {i.unit.replace("টাকা/", "")} · {i.dateLabel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="h-8 w-8 rounded-full border border-secondary text-lg leading-none"
                  onClick={() => setQty((s) => ({ ...s, [i.id]: Math.max(0, (s[i.id] ?? 0) - 1) }))}
                  aria-label="কমান"
                >
                  −
                </button>
                <span className="w-10 text-center font-semibold">{bnDigits(qty[i.id] ?? 0, lang)}</span>
                <button
                  className="h-8 w-8 rounded-full bg-primary text-lg leading-none text-white"
                  onClick={() => setQty((s) => ({ ...s, [i.id]: (s[i.id] ?? 0) + 1 }))}
                  aria-label="বাড়ান"
                >
                  +
                </button>
              </div>
            </div>
          ))}
          {shown.length === 0 && <p className="px-5 py-8 text-center text-muted">কোনো পণ্য পাওয়া যায়নি।</p>}
        </div>
      </div>

      <aside className="h-fit rounded-3xl bg-lightbg p-6 lg:sticky lg:top-32">
        <h2 className="text-lg font-bold text-ink">আপনার হিসাব</h2>
        {chosen.length === 0 ? (
          <p className="mt-3 text-sm text-muted">বাম থেকে পণ্যের পরিমাণ যোগ করুন — মোট খরচ এখানে দেখাবে।</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {chosen.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span className="text-ink">
                  {i.nameBn} × {bnDigits(qty[i.id], lang)}
                </span>
                <span className="font-semibold">৳{bnDigits(Math.round(i.priceMid * qty[i.id]).toLocaleString("en-US"), lang)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 border-t border-secondary pt-3">
          <p className="flex items-baseline justify-between">
            <span className="font-semibold text-ink">মোট</span>
            <span className="text-2xl font-bold text-primary">৳{bnDigits(Math.round(total).toLocaleString("en-US"), lang)}</span>
          </p>
          <p className="mt-1 text-xs text-muted">সর্বশেষ যাচাইকৃত দামের মাঝামাঝি মান দিয়ে হিসাব করা হয়েছে; প্রতিটি দামের সূত্র পণ্যের পেজে আছে।</p>
        </div>
      </aside>
    </div>
  );
}
