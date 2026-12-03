import "./globals.css";
import Script from "next/script";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: { default: "SoftX Admin", template: "%s | SoftX Admin" },
  description: "Manage softx.bd",
  robots: { index: false, follow: false },
  icons: { icon: "/softx-favicon.png" },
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
