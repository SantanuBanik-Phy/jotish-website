import type { Metadata } from "next";
import "@fontsource/noto-serif-bengali/400.css";
import "@fontsource/noto-serif-bengali/600.css";
import "@fontsource/noto-serif-bengali/700.css";
import "@fontsource/noto-serif-bengali/800.css";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/600.css";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "শান্তনু জ্যোতিষ — নির্ভুল বাংলা জন্মপত্রিকা ও কোষ্ঠী বিচার",
  description: "নাম, জন্ম তারিখ, সময় ও স্থান দিয়ে নির্ভুল বাংলা জন্মপত্রিকা (ঠিকুজি) তৈরি করুন",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn">
      <body className="min-h-screen antialiased">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
