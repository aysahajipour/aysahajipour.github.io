import WorkPage, { workMetadata, workStaticParams } from "../../../WorkPage";
import { LANG } from "@/i18n/edition";

export const dynamicParams = false;
export const generateStaticParams = workStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return workMetadata(LANG, (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <WorkPage lang={LANG} slug={(await params).slug} />;
}
