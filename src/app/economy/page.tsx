import { prisma } from "@/lib/prisma";
import { COUNTRIES, INDICATOR_META } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function EconomyPage() {
  const [indicators, countryRows] = await Promise.all([
    prisma.indicator.findMany({ orderBy: [{ code: "asc" }, { year: "asc" }] }),
    prisma.countryIndicator.findMany({ orderBy: [{ indicatorCode: "asc" }, { year: "desc" }] }),
  ]);

  const codes = [...new Set(indicators.map((i) => i.code))];
  const seriesByCode = new Map<string, typeof indicators>();
  for (const ind of indicators) {
    const arr = seriesByCode.get(ind.code) ?? [];
    arr.push(ind);
    seriesByCode.set(ind.code, arr);
  }

  // প্রতিটি দেশ × সূচকের সর্বশেষ মান
  const latestCountry = new Map<string, (typeof countryRows)[number]>();
  for (const r of countryRows) {
    const key = `${r.countryCode}:${r.indicatorCode}`;
    if (!latestCountry.has(key)) latestCountry.set(key, r);
  }
  const compareCodes = Object.keys(INDICATOR_META).filter((c) => c !== "min_wage");

  return (
    <div className="py-8">
      <h1 className="text-2xl font-bold text-ink">অর্থনীতি ও উন্নয়ন</h1>
      <p className="mt-1 text-sm text-muted">সূত্র: World Bank Open Data · প্রতিটি মানের পাশে সাল দেওয়া আছে।</p>

      <div className="mt-8 space-y-8">
        {codes.map((code) => {
          const meta = INDICATOR_META[code];
          const rows = seriesByCode.get(code) ?? [];
          if (!meta || !rows.length) return null;
          return (
            <section key={code} className="rounded-3xl border border-secondary bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold text-ink">{meta.bn}</h2>
                <p className="text-2xl font-bold text-primary">
                  {meta.format(rows[rows.length - 1].value)}
                  <span className="ml-2 text-sm font-medium text-muted">({rows[rows.length - 1].year})</span>
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {rows.map((r) => (
                  <div key={r.year} className="rounded-xl bg-lightbg px-3 py-2 text-center">
                    <p className="text-[11px] text-muted">{r.year}</p>
                    <p className="text-sm font-bold text-ink">{meta.format(r.value)}</p>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-ink">প্রতিবেশী দেশের সঙ্গে তুলনা</h2>
        <p className="mt-1 text-sm text-muted">প্রতিটি দেশের সর্বশেষ পাওয়া মান (সালসহ) · সূত্র: World Bank · চীন এই তুলনায় অন্তর্ভুক্ত নয়।</p>
        <div className="mt-4 overflow-x-auto rounded-3xl border border-secondary bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-secondary bg-lightbg text-left">
                <th className="px-4 py-3 font-semibold">সূচক</th>
                {COUNTRIES.map((c) => (
                  <th key={c.code} className="px-4 py-3 font-semibold">{c.bn}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compareCodes.map((code) => {
                const meta = INDICATOR_META[code];
                if (!meta) return null;
                return (
                  <tr key={code} className="border-b border-secondary/60 last:border-0">
                    <td className="px-4 py-3 font-medium text-ink">{meta.bn}</td>
                    {COUNTRIES.map((c) => {
                      const row = latestCountry.get(`${c.code}:${code}`);
                      return (
                        <td key={c.code} className={`px-4 py-3 ${c.code === "BGD" ? "font-bold text-primary" : ""}`}>
                          {row ? (
                            <>
                              {meta.format(row.value)}{" "}
                              <span className="text-xs text-muted">({row.year})</span>
                            </>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
