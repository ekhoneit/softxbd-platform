"use client";

import { useEffect } from "react";
import { isAuthenticated, login } from "@/lib/auth-helpers";

/**
 * Read-only preview support for the EkhoneIT homepage.
 *
 * When this admin is opened inside an iframe with `?preview=1`, it signs in
 * with the public demo account and opens the dashboard. The parent page blocks
 * all clicks with an overlay and sends scroll requests via postMessage, which
 * are applied here.
 */

const PREVIEW_FLAG = "softx_preview";
const DEMO_EMAIL =
  process.env.NEXT_PUBLIC_PREVIEW_LOGIN_EMAIL || "admin@ekhoneit.com";
const DEMO_PASSWORD =
  process.env.NEXT_PUBLIC_PREVIEW_LOGIN_PASSWORD || "ekhoneit1234";

// Only the EkhoneIT site (and local dev) may drive the preview.
const ALLOWED_PARENT =
  /^https?:\/\/(localhost(:\d+)?|127\.0\.0\.1(:\d+)?|([a-z0-9-]+\.)*(ekhoneit\.com|softx\.bd))$/i;

function inFrame() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function findScrollable(x, y) {
  let el = document.elementFromPoint(x, y);
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    if (
      /(auto|scroll)/.test(style.overflowY) &&
      el.scrollHeight > el.clientHeight
    ) {
      return el;
    }
    el = el.parentElement;
  }
  return document.scrollingElement || document.documentElement;
}

export default function PreviewBridge() {
  useEffect(() => {
    if (!inFrame()) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "1") {
      sessionStorage.setItem(PREVIEW_FLAG, "1");
    }
    if (sessionStorage.getItem(PREVIEW_FLAG) !== "1") return;

    // Sign in with the demo account and land on the dashboard.
    (async () => {
      const onDashboard = window.location.pathname.startsWith("/dashboard");
      if (!isAuthenticated()) {
        try {
          await login(DEMO_EMAIL, DEMO_PASSWORD);
        } catch {
          return; // leave the login page as is
        }
        window.location.replace("/dashboard");
      } else if (!onDashboard && window.location.pathname === "/") {
        window.location.replace("/dashboard");
      }
    })();

    const onMessage = (e) => {
      if (!ALLOWED_PARENT.test(e.origin)) return;
      const msg = e.data;
      if (!msg || msg.type !== "softx-preview-scroll") return;
      const target = findScrollable(msg.x, msg.y);
      target.scrollTop += msg.deltaY;
      const doc = document.scrollingElement || document.documentElement;
      e.source?.postMessage(
        {
          type: "softx-preview-scroll-state",
          atTop: doc.scrollTop <= 0,
          atBottom: doc.scrollTop + doc.clientHeight >= doc.scrollHeight - 1,
        },
        e.origin
      );
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return null;
}
