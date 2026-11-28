"use client";

import axios from "axios";
import { handleDemoApi, isDemoMode, resetDemoDatabase, getDemoDb } from "./demoApi";

let installed = false;

export function installDemoInterceptor() {
  if (typeof window === "undefined" || !isDemoMode() || installed) return;
  installed = true;

  // Ensure localStorage is seeded on first load
  getDemoDb();
  window.resetVoltGearDemo = () => {
    resetDemoDatabase();
    window.location.reload();
  };

  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

  const isTargetApiUrl = (urlStr) => {
    if (!urlStr || typeof urlStr !== "string") return false;
    if (urlStr.includes("/_next/")) return false;
    if (apiUrl && apiUrl !== "demo" && urlStr.startsWith(apiUrl)) return true;
    if (urlStr.startsWith("/api/")) return true;
    try {
      const u = new URL(urlStr, window.location.origin);
      if (u.pathname.startsWith("/api/")) return true;
    } catch {}
    return false;
  };

  // 1. Patch window.fetch
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const urlStr = typeof input === "string" ? input : input?.url || "";
    if (isTargetApiUrl(urlStr)) {
      const method = init?.method || (typeof input !== "string" ? input?.method : "GET") || "GET";
      let body = init?.body;
      if (!body && typeof input !== "string" && input?.clone) {
        try {
          body = await input.clone().text();
        } catch {}
      }
      const data = await handleDemoApi(urlStr, { method, body });
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return origFetch(input, init);
  };

  // 2. Patch axios default adapter
  const origAdapter = axios.defaults.adapter;
  axios.defaults.adapter = async (config) => {
    const base = (config.baseURL || "").replace(/\/+$/, "");
    const rel = config.url || "";
    const fullUrl = rel.startsWith("http") ? rel : `${base}${rel.startsWith("/") ? "" : "/"}${rel}`;
    if (isTargetApiUrl(fullUrl)) {
      const data = await handleDemoApi(fullUrl, {
        method: (config.method || "get").toUpperCase(),
        body: config.data,
      });
      return {
        data,
        status: 200,
        statusText: "OK",
        headers: { "content-type": "application/json" },
        config,
        request: {},
      };
    }
    if (typeof origAdapter === "function") {
      return origAdapter(config);
    }
    return axios.getAdapter(origAdapter)(config);
  };
}
