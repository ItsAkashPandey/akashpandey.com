import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Providers from "@/components/Providers";
import siteData from "@/data/site.json";
import {
  jsonLdProps,
  personSchema,
  websiteSchema,
} from "@/lib/structured-data";
import { cn } from "@/lib/utils";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import SvgFilters from "@/components/fx/SvgFilters";
import { Calistoga, Geist, Geist_Mono } from "next/font/google";
import "yet-another-react-lightbox/styles.css";
import "./globals.css";

// Calistoga for headlines, as on the original site; one sans for everything
// else and one mono for dates and coordinates. Geist and Geist Mono are
// variable fonts, so 400 to 600 come from a single file each.
const calistoga = Calistoga({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

const description =
  "Dr. Akash Kumar, geospatial researcher at IIT Roorkee: crop and vegetation phenology with PhenoCams, UAVs and satellite remote sensing, precision agriculture, and the Bhoomicam startup.";

export const metadata: Metadata = {
  metadataBase: new URL(siteData.url),
  title: {
    default: "Dr. Akash Kumar | Geospatial Researcher, IIT Roorkee",
    template: "%s | Dr. Akash Kumar",
  },
  description,
  applicationName: "Dr. Akash Kumar",
  authors: [{ name: "Akash Kumar", url: siteData.url }],
  creator: "Akash Kumar",
  publisher: "Akash Kumar",
  keywords: [
    "Dr. Akash Kumar",
    "Akash Kumar",
    "Akash Pandey",
    "geospatial research",
    "remote sensing",
    "precision agriculture",
    "vegetation phenology",
    "PhenoCam",
    "UAV mapping",
    "IIT Roorkee",
    "Bhoomicam",
  ],
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        { url: "/activities/feed.xml", title: "Activities · Dr. Akash Kumar" },
      ],
    },
  },
  // Each route segment adds its own preview image (opengraph-image.tsx).
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteData.url,
    siteName: "Dr. Akash Kumar",
    title: "Dr. Akash Kumar | Geospatial Researcher, IIT Roorkee",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Dr. Akash Kumar | Geospatial Researcher, IIT Roorkee",
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // The version query makes browsers drop the old cached icon; bump it
  // whenever the mark changes. /favicon.ico comes from src/app/favicon.ico.
  icons: {
    icon: [
      { url: "/favicon.svg?v=3", type: "image/svg+xml" },
      { url: "/favicon-192.png?v=3", type: "image/png", sizes: "192x192" },
    ],
    apple: "/apple-touch-icon.png?v=3",
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Each theme's --background, for the browser chrome.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9fafb" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1014" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // data-scroll-behavior: a new page starts at the top straight away, while
    // in-page links still scroll smoothly (globals.css). Next 16 no longer
    // does this without being asked.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script {...jsonLdProps(personSchema())} />
        <script {...jsonLdProps(websiteSchema)} />
      </head>
      <body
        className={cn(
          "bg-background min-h-dvh font-sans antialiased",
          geist.variable,
          calistoga.variable,
          geistMono.variable,
        )}
        suppressHydrationWarning
      >
        <a
          href="#main"
          className="bg-primary text-primary-foreground fixed top-3 left-3 z-[100] -translate-y-24 rounded-[10px] px-4 py-2.5 text-sm font-medium focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <SvgFilters />
        <Providers>
          <Header />
          <div className="site-shell relative z-10 flex flex-col">
            <main id="main" tabIndex={-1} className="grow outline-none">
              {children}
            </main>
          </div>
          <Footer />
        </Providers>
        <SpeedInsights />
      </body>
    </html>
  );
}
