import type { Metadata } from "next";
import { Suspense } from "react";
import DemoBuilder from "./DemoBuilder";

const title = "ساخت دموی سایت";
const description = "پیش‌نمایش سایت رستوران، کلینیک، فروشگاه، املاک، هتل یا مربیگری ورزشی را بسازید و عکس، رنگ و متن دلخواهتان را همان لحظه ببینید.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/demo/" },
  openGraph: { type: "website", locale: "fa_IR", url: "/demo/", title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  robots: { index: true, follow: true },
};

export default function DemoPage() {
  return <Suspense fallback={<main className="builder-page" aria-busy="true" />}><DemoBuilder /></Suspense>;
}
