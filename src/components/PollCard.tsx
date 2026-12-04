"use client";

import { useState } from "react";
import { bnDigits, useLang, useT } from "@/lib/i18n";

type PollData = {
  id: number;
  question: string;
  options: Array<{ id: number; label: string; votes: number }>;
};

export default function PollCard({ poll }: { poll: PollData }) {
  const { lang } = useLang();
  const t = useT();
  const [options, setOptions] = useState(poll.options);
  const [voted, setVoted] = useState(false);
  const [busy, setBusy] = useState(false);
  const total = options.reduce((a, o) => a + o.votes, 0);

  async function vote(optionId: number) {
    if (voted || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pollId: poll.id, optionId }),
      });
      if (res.ok) {
        const data = await res.json();
        setOptions(data.options);
        setVoted(true);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-secondary bg-white p-5 shadow-sm">
      <h3 className="text-lg font-bold text-ink">{poll.question}</h3>
      <div className="mt-4 space-y-2">
        {options.map((o) => {
          const pct = total ? Math.round((o.votes / total) * 100) : 0;
          return (
            <button
              key={o.id}
              onClick={() => vote(o.id)}
              disabled={voted || busy}
              className="relative w-full overflow-hidden rounded-xl border border-secondary px-4 py-2.5 text-left text-sm font-medium transition hover:border-primary disabled:cursor-default"
            >
              <span
                className="absolute inset-y-0 left-0 bg-secondary"
                style={{ width: voted || total ? `${pct}%` : 0 }}
              />
              <span className="relative flex items-center justify-between">
                <span>{o.label}</span>
                {(voted || total > 0) && (
                  <span className="text-muted">
                    {bnDigits(o.votes, lang)} · {bnDigits(pct, lang)}%
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">
        {voted ? t("voted") : t("vote")} · {t("totalVotes")}: {bnDigits(total, lang)}
      </p>
    </div>
  );
}
