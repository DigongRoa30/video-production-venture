import type { Metadata, Viewport } from "next";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import "./globals.css";
import { siteContent } from "@/content/site-content";
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
export const metadata: Metadata = {
  title: "Video Production Venture — Ongoing Video Content Partnerships",
  description: "A dedicated creative partner for brands that need consistent, high-quality video content, reels, YouTube Shorts and social-first storytelling.",
  openGraph: { title: "Video Production Venture", description: "Make your brand impossible to scroll past.", type: "website", images: [{ url: siteContent.media.socialImage, width: 1200, height: 630, alt: "Video Production Venture — Ongoing video content partnerships" }] },
  twitter: { card: "summary_large_image", title: "Video Production Venture", description: "Ongoing video content partnerships.", images: [siteContent.media.socialImage] },
  robots: { index: true, follow: true }
};
export const viewport: Viewport = { themeColor: "#0B0B0C", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${display.variable} ${body.variable}`}>{children}</body></html>;
}
