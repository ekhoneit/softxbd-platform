import "./globals.css";
import Script from "next/script";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: { default: "EkhoneIT Admin", template: "%s | EkhoneIT Admin" },
  description: "Manage ekhoneit.com",
  robots: { index: false, follow: false },
  icons: { icon: [{ url: "/ekhoneit-favicon.ico", sizes: "any" }, { url: "/ekhoneit-favicon.png", type: "image/png" }], apple: "/ekhoneit-apple-icon.png" },
};

// Apply the saved / system theme before the first paint (no flash)
const themeScript = `(function(){try{var t=localStorage.getItem('sx-admin-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="bn" suppressHydrationWarning>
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
      <body className="min-h-screen">
        <Script id="sx-theme" strategy="beforeInteractive">{themeScript}</Script>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: "6px", background: "#0d1526", color: "#f8fafc", fontSize: "14px" },
          }}
        />
        {children}
      </body>
    </html>
  );
}
