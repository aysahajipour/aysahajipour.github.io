"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { hasDemoSession } from "@/lib/demoAccess";

/** Says that the full demo needs an account, for visitors who are not signed in. */
export default function DemoLock({ label }: { label: string }) {
  const [locked, setLocked] = useState(false);
  useEffect(() => { setLocked(!hasDemoSession()); }, []);
  return locked ? <span className="concept-live-lock"><Lock size={15} aria-hidden="true"/>{label}</span> : null;
}
