"use client";

import { useEffect } from "react";

/** Starts the worker that keeps the site's files on the device (public/sw.js), once the page has settled. */
export default function KeepFiles() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let id = 0;
    const start = () => { id = window.setTimeout(() => { navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => { /* private window: the site works without it */ }); }, 2500); };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => { window.clearTimeout(id); window.removeEventListener("load", start); };
  }, []);
  return null;
}
