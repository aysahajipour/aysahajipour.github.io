"use client";

import { useState } from "react";

export default function CopyButton({ code, name }: { code: string; name: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  };
  return (
    <button type="button" className="code-copy" onClick={copy} aria-label={`کپی ${name}`}>
      <span aria-live="polite">{state === "done" ? "کپی شد ✓" : state === "failed" ? "دستی انتخاب کن" : "کپی"}</span>
    </button>
  );
}
