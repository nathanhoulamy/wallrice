import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Victor_Mono, Inter } from "next/font/google";
import "./globals.css";

const victorMono = Victor_Mono({
  subsets: ["latin"],
  variable: "--font-victor-mono",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const description =
  "WallRice is a small utility to colorize your wallpapers with your own color palettes.";

export const metadata: Metadata = {
  metadataBase: new URL("https://wallrice.xyz"),
  title: "WallRice",
  description,
  openGraph: {
    title: "WallRice",
    description,
    url: "/",
    siteName: "WallRice",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "WallRice",
    description,
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${victorMono.variable} antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
