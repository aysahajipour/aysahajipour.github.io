import type { MouseEventHandler } from "react";
import Link from "next/link";
import { localePath, type Locale } from "@/i18n/config";
import { brandEnd } from "@/lib/brand";

/** The logo, the same in the header and the footer of every page. */
export default function Brand({ lang, label, onClick }: { lang: Locale; label: string; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return <Link prefetch={false} href={localePath(lang, "/")} className="brand" onClick={onClick}><span className="brand-mark" aria-hidden="true">&lt;/&gt;</span><span className="brand-name" aria-hidden="true">limestack<b>{brandEnd}</b></span><span className="sr-only">{label}</span></Link>;
}
