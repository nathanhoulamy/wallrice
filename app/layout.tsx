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

const title = "WallRice: recolor wallpapers to Catppuccin, Gruvbox, Nord";
const description =
  "WallRice is a small utility to colorize your wallpapers with your own color palettes.";

export const metadata: Metadata = {
  // The bare domain redirects here.
  metadataBase: new URL("https://www.wallrice.xyz"),
  title,
  description,
  // Links with a palette or mode are all this one page.
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "WallRice",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title,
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
