import type { ReactNode } from "react";
import Link from "next/link";
import LanguageSwitcher from "../../LanguageSwitcher";
import ThemeToggle from "../../ThemeToggle";
import { LANG, to } from "@/i18n/edition";

/** Header of the simple pages around the home page (price, guides, cheat sheets, challenges, code): brand, links, day/night. */
export default function FreeNav({ children }: { children: ReactNode }) {
  return <nav className="free-nav" aria-label="ناوبری">
    <Link prefetch={false} href={to("/")} className="free-logo" aria-label="limestack.dev، صفحه‌ی اصلی"><i aria-hidden="true">&lt;/&gt;</i><span>limestack<b>.dev</b></span></Link>
    <span className="free-nav-links">{children}<LanguageSwitcher lang={LANG} label="زبان سایت"/><ThemeToggle lang={LANG}/></span>
  </nav>;
}
