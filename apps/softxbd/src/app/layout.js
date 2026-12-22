import "./globals.css";
import Script from "next/script";
import { Toaster } from "react-hot-toast";
import { getSite } from "@/lib/site";
import ChatWidget from "@/components/SoftX/ChatWidget";

export async function generateMetadata() {
  const { site } = await getSite();
  return {
    title: site.seoTitle,
    description: site.seoDescription,
    metadataBase: new URL(`https://${site.domain || "ekhoneit.com"}`),
    openGraph: { title: site.seoTitle, description: site.seoDescription, locale: "bn_BD", type: "website", images: [{ url: "/ekhoneit-logo.png", width: 960, height: 326, alt: "EkhoneIT" }] },
    icons: {
      icon: [
        { url: "/ekhoneit-favicon.ico", sizes: "any" },
        { url: "/ekhoneit-favicon.png", type: "image/png", sizes: "96x96" },
      ],
      shortcut: "/ekhoneit-favicon.ico",
      apple: "/ekhoneit-apple-icon.png",
    },
  };
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#070b14" },
  ],
};

// Saved choice, else the device setting. Runs before paint so there is no flash.
const themeScript = `(function(){try{var t=localStorage.getItem('sx-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className="h-full scroll-smooth antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        {/* Bangla digits and ৳ from Noto Sans Bengali (Hind Siliguri's ১ looks broken); only these 11 glyphs are downloaded */}
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@300;400;500;600;700&text=%E0%A7%A6%E0%A7%A7%E0%A7%A8%E0%A7%A9%E0%A7%AA%E0%A7%AB%E0%A7%AC%E0%A7%AD%E0%A7%AE%E0%A7%AF%E0%A7%B3&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Script id="sx-theme" strategy="beforeInteractive">{themeScript}</Script>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { borderRadius: "6px", background: "#0d1526", color: "#f8fafc", fontSize: "15px" },
          }}
        />
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
