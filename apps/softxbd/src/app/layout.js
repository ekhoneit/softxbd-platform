import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "SoftXBD | Enterprise E-Commerce Software & Storefront Solutions",
  description:
    "Launch high-converting, blazing-fast e-commerce websites with full admin panel, inventory, POS, courier & analytics. Built by SoftXBD (softx.bd).",
  icons: {
    icon: [{ url: "/softx-favicon.png?v=3", type: "image/png" }],
    shortcut: "/softx-favicon.png?v=3",
    apple: "/softx-favicon.png?v=3",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full scroll-smooth antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "6px",
              background: "#0F172A",
              color: "#F8FAFC",
              fontSize: "13px",
              fontWeight: 600,
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
