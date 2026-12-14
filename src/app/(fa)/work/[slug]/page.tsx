import WorkPage, { workMetadata, workStaticParams } from "../../../WorkPage";

export const dynamicParams = false;
export const generateStaticParams = workStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return workMetadata("fa", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <WorkPage lang="fa" slug={(await params).slug} />;
}
