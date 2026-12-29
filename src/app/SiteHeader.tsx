import Link from "next/link";
import { ArrowUpLeft, UserRound } from "lucide-react";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { panelEnabled } from "@/lib/panel/backend";
import { homeUi } from "@/lib/sections";
import { site } from "@/lib/site";
import Brand from "./Brand";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileMenu, { type MenuGroup } from "./MobileMenu";
import SoundToggle from "./SoundToggle";
import ThemeToggle from "./ThemeToggle";
import { siteWords } from "./siteWords";
import "./site-chrome.css";

/** One header for every page. On the home page the links jump to its sections; elsewhere they lead there. */
export default function SiteHeader({ lang, onHome }: { lang: Locale; onHome?: boolean }) {
  const t = getDictionary(lang), n = t.nav, w = siteWords[lang];
  const section = (id: string) => `${onHome ? "" : localePath(lang, "/")}#${id}`;
  const page = (path: string) => localePath(lang, path);
  const orderHref = section("project-brief");
  const accountHref = panelEnabled ? page("/account/") : undefined;
  const links: [string, string][] = [
    [section("work"), n.demos], [section("projects"), n.projects], [section("pricing"), homeUi.pricingNav[lang]],
    ...(lang === "fa" ? [] : [[section("resume"), n.about] as [string, string]]),
    [page("/guide/"), w.guides], [section("faq"), homeUi.faqNav[lang]],
  ];
  const groups: MenuGroup[] = [
    { title: t.common.menuWork, items: [
      { href: section("work"), label: n.demos, icon: "demos" }, { href: section("projects"), label: n.projects, icon: "projects" },
      { href: section("pricing"), label: homeUi.pricingNav[lang], icon: "price" },
    ] },
    { title: w.more, items: [
      ...(lang === "fa" ? [] : [{ href: section("resume"), label: n.about, icon: "about" as const }]),
      { href: page("/guide/"), label: w.guides, icon: "guide" }, { href: section("faq"), label: homeUi.faqNav[lang], icon: "faq" },
      { href: site.whatsapp, label: w.whatsapp, icon: "chat" },
    ] },
  ];
  return <>
    {!onHome && <a className="skip-link" href="#content">{t.common.skip}</a>}
    <header className="sh"><div className="sh-in">
      <Brand lang={lang} label={t.common.homeAria}/>
      <nav className="sh-nav" aria-label={t.common.mainNav}>{links.map(([href, label]) => href.startsWith("#") ? <a key={href} href={href}>{label}</a> : <Link key={href} prefetch={false} href={href}>{label}</Link>)}</nav>
      <div className="sh-tools">
        {onHome && <SoundToggle lang={lang}/>}<ThemeToggle lang={lang}/><LanguageSwitcher lang={lang} label={t.common.chooseLanguage}/>
        {accountHref && <Link prefetch={false} href={accountHref} className="sh-account" aria-label={t.order.account} title={t.order.account}><UserRound size={19} aria-hidden="true"/></Link>}
        <Link prefetch={false} href={orderHref} className="sh-order">{n.start} <ArrowUpLeft size={17} aria-hidden="true"/></Link>
        <MobileMenu lang={lang} orderHref={orderHref} accountHref={accountHref} groups={groups}
          labels={{ home: t.common.homeAria, open: t.common.openMenu, close: t.common.closeMenu, nav: t.common.mobileNav, ready: t.common.menuReady, start: n.start, account: t.order.account, chooseLanguage: t.common.chooseLanguage }}/>
      </div>
    </div></header>
    {!onHome && <span id="content" tabIndex={-1}/>}
  </>;
}
