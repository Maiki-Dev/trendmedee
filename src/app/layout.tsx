import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TrendMedee.mn - Монголын хамгийн сүүлийн үеийн мэдээ мэдээлэл",
  description: "Улс төр, эдийн засаг, нийгэм, соёл, технологийн шинэ мэдээг цаг алдалгүй хүлээн аваарай.",
  keywords: ["Mongolia", "News", "Trend", "Ulaanbaatar", "Politics", "Economy"],
  authors: [{ name: "TrendMedee Team" }],
  openGraph: {
    title: "TrendMedee.mn",
    description: "Монголын хамгийн сүүлийн үеийн мэдээ мэдээлэл",
    type: "website",
    locale: "mn_MN",
  },
};

import { Toaster } from 'sonner';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn" className={`${inter.variable} ${manrope.variable}`}>
      <body className="font-sans antialiased bg-gray-50 text-gray-900 min-h-screen">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
