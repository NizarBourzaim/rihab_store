import "./globals.css";
import Script from "next/script";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CartProvider } from "../context/CartContext";
import { LanguageProvider } from "../context/LanguageContext";

const GA_MEASUREMENT_ID = "G-1K1CB0H2H4";

export const metadata = {
  metadataBase: new URL("https://rinifaza.com"),
  title: {
    default: "Rinifaza | Luxurious Islamic Fashion",
    template: "%s | Rinifaza",
  },
  description:
    "Discover elegant modest fashion and limited capsule collections by Rinifaza, designed for women who value luxury, faith, and individuality.",
  applicationName: "Rinifaza",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "144x144" }],
  },
  keywords: [
    "modest fashion",
    "Islamic fashion",
    "luxury modest clothing",
    "modest dresses",
    "Rinifaza",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://rinifaza.com",
    siteName: "Rinifaza",
    title: "Rinifaza | Luxurious Islamic Fashion",
    description:
      "Elegant modest fashion and limited capsule collections designed for women who value luxury, faith, and individuality.",
    images: [
      {
        url: "/logo.png",
        width: 1872,
        height: 546,
        alt: "Rinifaza - Luxurious Islamic Fashion",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rinifaza | Luxurious Islamic Fashion",
    description:
      "Elegant modest fashion and limited capsule collections designed for women who value luxury, faith, and individuality.",
    images: ["/logo.png"],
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
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://rinifaza.com/#organization",
      name: "Rinifaza",
      url: "https://rinifaza.com",
      logo: "https://rinifaza.com/logo.png",
      description:
        "Rinifaza creates elegant, limited capsule collections in luxurious modest fashion.",
    },
    {
      "@type": "WebSite",
      "@id": "https://rinifaza.com/#website",
      name: "Rinifaza",
      url: "https://rinifaza.com",
      publisher: { "@id": "https://rinifaza.com/#organization" },
      inLanguage: ["en", "fr"],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-black text-white">
        <LanguageProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}