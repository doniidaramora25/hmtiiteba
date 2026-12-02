
import type { Metadata } from "next";
import "./globals.css";
import InteractionEffects from "./InteractionEffects";
import { Cormorant_Garamond, Allura } from "next/font/google";

const editorialFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

const scriptFont = Allura({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "HMTI ITEBA — Bertumbuh, Berkarya, Berdampak",
    template: "%s | HMTI ITEBA"
  },
  description:
    "Website resmi Himpunan Mahasiswa Teknik Industri Institut Teknologi Batam periode 2026/2027.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  openGraph: {
    title: "HMTI ITEBA",
    description: "Bertumbuh, berkarya, dan memberi dampak.",
    type: "website",
    locale: "id_ID"
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${editorialFont.variable} ${scriptFont.variable}`}>
        <InteractionEffects />
        {children}
      </body>
    </html>
  );
}
