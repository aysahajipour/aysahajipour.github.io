import { notFound } from "next/navigation";
import { isLocale, prefixedLocales } from "@/i18n";
import WorkPage, { workMetadata, workStaticParams } from "../../../WorkPage";

export const dynamicParams = false;
export function generateStaticParams() {
  return prefixedLocales.flatMap(lang => workStaticParams().map(p => ({ lang, ...p })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return isLocale(lang) ? workMetadata(lang, slug) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  return <WorkPage lang={lang} slug={slug} />;
}
