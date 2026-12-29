"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { hasOwnNavigation, isHome } from "@/lib/ownNavigation";

/** The site's header and footer, left out where a page brings its own: the studio and the panels, and the home page's header. */
export default function ShowOn({ part, children }: { part: "header" | "footer"; children: ReactNode }) {
  const path = usePathname() || "/";
  if (hasOwnNavigation(path) || (part === "header" && isHome(path))) return null;
  return children;
}
