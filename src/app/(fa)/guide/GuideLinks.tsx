import Link from "next/link";
import { guides } from "@/lib/guides";
import { to } from "@/i18n/edition";

/** Links to the guides at the end of a page, so visitors and search engines find them from every related page. */
export default function GuideLinks({ title, not }: { title: string; not?: string }) {
  return <nav aria-labelledby="guides"><h2 id="guides">{title}</h2><ul className="site-more">{guides.filter(g => g.slug !== not).map(g => <li key={g.slug}><Link prefetch={false} href={to(`/guide/${g.slug}/`)}>{g.name}</Link></li>)}</ul></nav>;
}
