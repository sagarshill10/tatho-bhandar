"use client";

import { useT } from "@/lib/i18n";

export default function Footer() {
  const t = useT();
  return (
    <footer className="mt-16 bg-primaryDark text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold">{t("siteName")}</p>
          <p className="mt-2 text-sm text-white/80">{t("footerNote")}</p>
        </div>
        <div className="text-sm text-white/80">
          <p className="mb-2 font-semibold text-white">তথ্যের সূত্র</p>
          <p>কৃষি বিপণন অধিদপ্তর (DAM) · ট্রেডিং কর্পোরেশন অব বাংলাদেশ (TCB) · বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS) · World Bank Open Data</p>
        </div>
        <div className="text-sm text-white/80">
          <p className="mb-2 font-semibold text-white">কৃতিত্ব</p>
          <a
            href="https://joyshill.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
          >
            {t("developedBy")}
          </a>
          <p className="mt-1">AI Vibe Coder / Website Developer</p>
        </div>
      </div>
      <div className="border-t border-white/15 py-3 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {t("siteName")}
      </div>
    </footer>
  );
}
