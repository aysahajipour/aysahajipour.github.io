"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * On a phone the back button should close what is on top, not leave the site. While `open`, one extra history
 * entry exists; going back removes it and calls `onBack`. Closing any other way takes the entry away again,
 * unless the visitor is already on their way to another address. Call the returned function before opening another
 * page from the overlay with "replace": the new page then takes the place of the extra entry.
 */
export function useBackClose(open: boolean, onBack: () => void) {
  const back = useRef(onBack), leaving = useRef(false);
  useEffect(() => { back.current = onBack; });
  useEffect(() => {
    if (!open) return;
    const href = window.location.href;
    // Next.js keeps its router data in history.state, so it is copied along.
    window.history.pushState({ ...window.history.state, overlay: true }, "");
    let popped = false;
    leaving.current = false;
    const onPop = () => { popped = true; back.current(); };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      // Wait for a tapped link to change the address first; then there is nothing to take back.
      if (!popped && !leaving.current) window.setTimeout(() => { if (window.history.state?.overlay && window.location.href === href) window.history.back(); }, 0);
    };
  }, [open]);
  return useCallback(() => { leaving.current = true; }, []);
}
