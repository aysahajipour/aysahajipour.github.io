import { notFound } from "next/navigation";
import { isLocale, prefixedLocales } from "@/i18n";
import RootShell, { rootMetadata, rootViewport } from "../RootShell";

export const dynamicParams = false;
export function generateStaticParams() { return prefixedLocales.map(lang => ({ lang })); }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return isLocale(lang) ? rootMetadata(lang) : {};
}
export const viewport = rootViewport;

export default async function LocaleLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ lang: string }> }>) {
  const { lang } = await params;
  if (!isLocale(lang) || lang === "fa") notFound();
  return <RootShell lang={lang}>{children}</RootShell>;
}
