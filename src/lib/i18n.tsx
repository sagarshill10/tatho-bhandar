"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "bn" | "en";

const dict = {
  siteName: { bn: "বাংলাদেশ তথ্যভান্ডার", en: "Bangladesh Tathya Bhandar" },
  tagline: {
    bn: "আগে দাম কত ছিল, এখন কত, কেন বদলাল — যাচাইকৃত তথ্যে জানুন",
    en: "What prices were, what they are now, and why they changed — with verified data",
  },
  navHome: { bn: "হোম", en: "Home" },
  navProducts: { bn: "পণ্য ও বাজারদর", en: "Products & Prices" },
  navEconomy: { bn: "অর্থনীতি ও তুলনা", en: "Economy & Comparison" },
  navFactCheck: { bn: "ফ্যাক্ট-চেক", en: "Fact-Check" },
  navPolls: { bn: "জনমত জরিপ", en: "Opinion Polls" },
  navCalculator: { bn: "পরিবারের বাজেট", en: "Family Budget" },
  searchPlaceholder: { bn: "পণ্য খুঁজুন… যেমন: চাল, morich, oil", en: "Search products… e.g. rice, morich, oil" },
  todaysMarket: { bn: "সর্বশেষ যাচাইকৃত বাজারদর", en: "Latest Verified Market Prices" },
  viewAll: { bn: "সব দেখুন", en: "View all" },
  categories: { bn: "বিভাগসমূহ", en: "Categories" },
  economySnapshot: { bn: "অর্থনীতির ঝলক", en: "Economy at a Glance" },
  latestUpdates: { bn: "সর্বশেষ আপডেট", en: "Latest Updates" },
  factCheckTitle: { bn: "ফ্যাক্ট-চেক", en: "Fact-Check" },
  pollTitle: { bn: "জনমত জরিপ", en: "Opinion Poll" },
  calculatorTitle: { bn: "পরিবারের মাসিক বাজার খরচ", en: "Monthly Family Market Cost" },
  priceHistory: { bn: "দামের ইতিহাস", en: "Price History" },
  year: { bn: "বছর", en: "Year" },
  price: { bn: "দাম", en: "Price" },
  source: { bn: "সূত্র", en: "Source" },
  date: { bn: "তারিখ", en: "Date" },
  region: { bn: "এলাকা", en: "Region" },
  noPriceYet: { bn: "যাচাইকৃত দাম এখনো যোগ হয়নি", en: "Verified price not added yet" },
  currentPrice: { bn: "সর্বশেষ যাচাইকৃত দাম", en: "Latest verified price" },
  highestYear: { bn: "সবচেয়ে বেশি দামের বছর", en: "Highest-price year" },
  related: { bn: "সম্পর্কিত পণ্য", en: "Related products" },
  developedBy: { bn: "Developed by Joy Shill", en: "Developed by Joy Shill" },
  footerNote: {
    bn: "প্রতিটি দামের সঙ্গে সূত্র ও তারিখ দেওয়া আছে। যাচাই ছাড়া কোনো দাম প্রকাশ করা হয় না।",
    en: "Every price carries its source and date. No price is published without verification.",
  },
  vote: { bn: "ভোট দিন", en: "Vote" },
  voted: { bn: "আপনার ভোট গণনা করা হয়েছে", en: "Your vote has been counted" },
  totalVotes: { bn: "মোট ভোট", en: "Total votes" },
  countryComparison: { bn: "প্রতিবেশী দেশের সঙ্গে তুলনা", en: "Comparison with Neighbouring Countries" },
} as const;

export type DictKey = keyof typeof dict;

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "bn",
  setLang: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");

  useEffect(() => {
    const saved = window.localStorage.getItem("tb-lang");
    if (saved === "en" || saved === "bn") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem("tb-lang", l);
    } catch {}
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function useT() {
  const { lang } = useLang();
  return (key: DictKey) => dict[key][lang];
}

/** ইংরেজি সংখ্যাকে বাংলা সংখ্যায় রূপান্তর (বাংলা মোডে) */
export function bnDigits(input: string | number, lang: Lang): string {
  const s = String(input);
  if (lang !== "bn") return s;
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return s.replace(/[0-9]/g, (c) => map[Number(c)]);
}

export function fmtDate(d: Date | string, lang: Lang): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const iso = date.toISOString().slice(0, 10);
  return bnDigits(iso, lang);
}
