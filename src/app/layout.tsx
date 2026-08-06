import type { Metadata } from "next";
import { Noto_Serif_SC } from "next/font/google";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Header from "@/components/Header";
import "./globals.css";

// Noto Serif SC has no chinese-specific subset in next/font/google
// (only cyrillic, latin, latin-ext, vietnamese are available), so we
// pre-declare latin for the latin-only preloads but rely on
// display: "swap" + weight list + adjustFontFallback:false to load
// the full CJK glyph set from Google Fonts. This fixes the empty-box
// (□) issue on the poem reading view that was caused by next/font
// serving only the latin glyph subset.
const notoSerif = Noto_Serif_SC({
  variable: "--font-noto-serif",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Chinese Poetry | 古诗词",
  description: "Explore the timeless beauty of Chinese poetry from Tang, Song, Yuan, Ming, and Qing dynasties",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${notoSerif.variable} antialiased`}>
        <LanguageProvider>
          <Header />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
