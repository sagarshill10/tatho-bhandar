"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLang, useT } from "@/lib/i18n";

export default function Header() {
  const { lang, setLang } = useLang();
  const t = useT();
  const router = useRouter();
  const [q, setQ] = useState("");

  const nav = [
    { href: "/", label: t("navHome") },
    { href: "/products", label: t("navProducts") },
    { href: "/economy", label: t("navEconomy") },
    { href: "/fact-check", label: t("navFactCheck") },
    { href: "/polls", label: t("navPolls") },
    { href: "/calculator", label: t("navCalculator") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-secondary bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          {/* লোগো: সবুজ খিলানের নিচে তথ্যের তাক + লাল সূর্যের বিন্দু */}
          <svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M6 42 V22 a18 18 0 0 1 36 0 V42 h-6 V22 a12 12 0 0 0 -24 0 V42 Z" fill="#145C42" />
            <rect x="15" y="26" width="18" height="3.4" rx="1.2" fill="#fff" />
            <rect x="15" y="32" width="18" height="3.4" rx="1.2" fill="#fff" opacity=".75" />
            <circle cx="24" cy="17" r="4.2" fill="#D94343" />
          </svg>
          <span className="leading-tight">
            <span className="block text-lg font-bold text-primary">{t("siteName")}</span>
            <span className="block text-[11px] text-muted">Bangladesh Information Vault</span>
          </span>
        </Link>

        <form
          className="order-3 flex w-full min-w-0 flex-1 sm:order-2 sm:w-auto sm:min-w-[220px]"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/products?q=${encodeURIComponent(q)}`);
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-full border border-secondary bg-lightbg px-4 py-2 text-sm outline-none focus:border-primary"
          />
        </form>

        <div className="order-2 ml-auto flex items-center gap-1 sm:order-3">
          <button
            onClick={() => setLang("bn")}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${lang === "bn" ? "bg-primary text-white" : "text-muted"}`}
          >
            বাংলা
          </button>
          <button
            onClick={() => setLang("en")}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${lang === "en" ? "bg-primary text-white" : "text-muted"}`}
          >
            EN
          </button>
        </div>

        <nav className="order-4 flex w-full gap-1 overflow-x-auto text-sm">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-full px-3 py-1.5 font-medium text-ink hover:bg-secondary">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
