import { notFound } from "next/navigation";
import { isLocale, prefixedLocales } from "@/i18n";
import LegalPage, { legalMetadata } from "../../_legal/LegalPage";

export const dynamicParams = false;
export function generateStaticParams() { return prefixedLocales.map(lang => ({ lang })); }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return isLocale(lang) ? legalMetadata("terms", lang) : {};
}

export default async function LocalizedTermsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <LegalPage kind="terms" lang={lang}/>;
}
