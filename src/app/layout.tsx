import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Ticker from "@/components/Ticker";
import { getLatestPrices } from "@/lib/data";

export const metadata: Metadata = {
  title: "বাংলাদেশ তথ্যভান্ডার — Bangladesh Information Vault",
  description:
    "বাংলাদেশের বাজারদর, অর্থনীতি, উন্নয়ন সূচক ও ফ্যাক্ট-চেক — প্রতিটি তথ্য যাচাইকৃত সূত্র ও তারিখসহ।",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let tickerItems: Awaited<ReturnType<typeof getLatestPrices>> = [];
  try {
    tickerItems = await getLatestPrices(15);
  } catch {
    tickerItems = [];
  }
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <LanguageProvider>
          <Header />
          <Ticker items={tickerItems} />
          <main className="mx-auto min-h-[60vh] max-w-7xl px-4">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
