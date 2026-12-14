import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import HomePage from "../HomePage";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <HomePage lang={lang} />;
}
