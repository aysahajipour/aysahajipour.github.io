"use client";

import { saveBriefDraft } from "@/lib/leads";

/** Opens the order form on the home page with this business and package already filled in. */
export default function OrderLink({ pkg, notes, goal, className, children }: { pkg: string; notes: string; goal: string; className: string; children: React.ReactNode }) {
  return <a className={className} href="/#project-brief" onClick={() => saveBriefDraft({ pkg, notes, goal })}>{children}</a>;
}
