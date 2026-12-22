import {
  Inter,
  Manrope,
  Hind_Siliguri,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { cloudinaryLoader } from "@/lib/imageLoader";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  preload: false, // fallback font: loads only if used, does not compete with the banner
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  preload: false,
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  preload: false, // Bangla text: loads when a page uses it
});

import Script from "next/script";
import DemoBootstrap from "@/lib/DemoBootstrap";
import PageTracker from "@/components/Analytics/PageTracker";
import { CartDrawerProvider } from "@/context/CartDrawerContext";
import FloatingCart from "@/components/Cart/FloatingCart";
// import AiAssistantWidget from "@/components/AiAssistant/AiAssistantWidget";
// import WelcomeAudioPlayer from "@/components/AiAssistant/WelcomeAudioPlayer";
import PromotionalPopup from "@/components/Shared/PromotionalPopup";
import ThemeColorInjector from "@/components/Shared/ThemeColorInjector";
import ScrollToTop from "@/components/Shared/ScrollToTop";


const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://demogear.ekhoneit.com";

export async function generateMetadata() {
  let faviconUrl = "/voltgear-logo.svg";
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${apiUrl}/api/store-settings`, {
      next: { revalidate: 30 },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.data?.favicon) {
        faviconUrl = data.data.favicon;
      }
    }
  } catch (e) {
    // fallback to /voltgear-logo.svg
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: "VoltGear BD | Authentic Gadgets & Electronics in Bangladesh",
      template: "%s | VoltGear BD",
    },
    description:
      "VoltGear BD sells 100% authentic gadgets and electronics in Bangladesh: earbuds, headphones, smartwatches, smart speakers, laptops and chargers, with cash on delivery and fast nationwide shipping.",
    keywords: [
      "voltgear bd",
      "voltgear bd",
      "demogear.ekhoneit.com",
      "voltgear bd online shop",
      "gadgets in bangladesh",
      "electronics shop bangladesh",
      "earbuds price in bangladesh",
      "smartwatch price in bd",
      "smart speakers bangladesh",
      "laptops in bangladesh",
      "chargers and power banks bd",
      "authentic gadgets bd",
      "cash on delivery gadgets",
      "fast delivery bangladesh",
    ],
    authors: [{ name: "VoltGear BD", url: SITE_URL }],
    creator: "VoltGear BD",
    publisher: "VoltGear BD",
    alternates: {
      canonical: SITE_URL,
    },
    robots: {
      index: true,
      follow: true,
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "en_BD",
      url: SITE_URL,
      siteName: "VoltGear BD",
      title: "VoltGear BD | Authentic Gadgets & Electronics in Bangladesh",
      description:
        "Shop authentic earbuds, smartwatches, smart speakers, laptops and chargers with official warranty, cash on delivery and fast delivery across Bangladesh.",
      images: [
        {
          url: "/voltgear-logo.svg",
          width: 1200,
          height: 630,
          alt: "VoltGear BD - Authentic Gadgets & Electronics in Bangladesh",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "VoltGear BD | Authentic Gadgets & Electronics in Bangladesh",
      description:
        "Shop authentic earbuds, smartwatches, smart speakers, laptops and chargers with official warranty, cash on delivery and fast delivery across Bangladesh.",
      images: ["/voltgear-logo.svg"],
    },
    icons: {
      // Cloudinary favicons are resized (the uploaded file can be 300KB+)
      icon: cloudinaryLoader({ src: faviconUrl, width: 64 }),
      shortcut: cloudinaryLoader({ src: faviconUrl, width: 64 }),
      apple: cloudinaryLoader({ src: faviconUrl, width: 180 }),
    },
  };
}

export default async function RootLayout({ children }) {
  // Tracking IDs come only from the admin panel (Pixel, GTM & GA page); nothing is hardcoded
  let dynamicGtmId = "";
  let dynamicPixelId = "";
  let capiEnabled = false;
  let facebookDomainVerification = "";
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${apiUrl}/api/store-settings`, {
      next: { revalidate: 30 },
    });
    if (res.ok) {
      const data = await res.json();
      const gtm = String(data?.data?.gtmId || "").trim().toUpperCase();
      if (/^GTM-[A-Z0-9]+$/.test(gtm)) dynamicGtmId = gtm;
      const pixel = String(data?.data?.pixelId || "").trim();
      if (/^\d{6,20}$/.test(pixel)) dynamicPixelId = pixel;
      capiEnabled = data?.data?.capiEnabled === true;
      if (data?.data?.facebookDomainVerification?.trim()) {
        facebookDomainVerification = data.data.facebookDomainVerification.trim();
      }
    }
  } catch (_) {}
  const organizationSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "VoltGear BD | Authentic Gadgets & Electronics in Bangladesh",
        description:
          "VoltGear BD sells 100% authentic gadgets and electronics with official warranty, cash on delivery and fast delivery across Bangladesh.",
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "VoltGear BD",
        url: SITE_URL,
        logo: `${SITE_URL}/voltgear-logo.svg`,
        sameAs: ["https://www.facebook.com/ekhoneit"],
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        {facebookDomainVerification ? (
          <meta name="facebook-domain-verification" content={facebookDomainVerification} />
        ) : null}
        {/* Fonts are self-hosted by next/font; product/banner photos come from Cloudinary */}
        <link rel="preconnect" href="https://res.cloudinary.com" />
      </head>
      <body
        className={`${plusJakartaSans.variable} ${inter.variable} ${manrope.variable} ${hindSiliguri.variable} antialiased min-h-screen flex flex-col bg-white text-slate-800`}
      >
        {dynamicGtmId ? (
          <Script
            id="google-tag-manager"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${dynamicGtmId}');`,
            }}
          />
        ) : null}
        <script
          id="ld-json"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        {dynamicGtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${dynamicGtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ) : null}
        {/* Meta Pixel: only when a Pixel ID is saved on the admin Pixel, GTM & GA page */}
        {dynamicPixelId ? (
          <>
            <Script
              id="meta-pixel-dynamic"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${dynamicPixelId}');`,
              }}
            />
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                src={`https://www.facebook.com/tr?id=${dynamicPixelId}&ev=PageView&noscript=1`}
                alt=""
              />
            </noscript>
          </>
        ) : null}
        {/* Meta Conversions API on: browser events are also sent to our server (same event_id, so Meta counts them once) */}
        {dynamicPixelId && capiEnabled ? (
          <Script id="meta-capi-flag" strategy="beforeInteractive">{`window.__META_CAPI__=true;`}</Script>
        ) : null}
        <DemoBootstrap />
        <PageTracker />
        <ThemeColorInjector />
        <CartDrawerProvider>
          {children}
          <FloatingCart />
          {/* <WelcomeAudioPlayer /> */}
          {/* <AiAssistantWidget /> */}
          <PromotionalPopup />
          <ScrollToTop />
        </CartDrawerProvider>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
