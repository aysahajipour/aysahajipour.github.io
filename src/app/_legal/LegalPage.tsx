import Link from "next/link";
import { site } from "@/lib/site";
import "./legal.css";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="legal" dir="rtl">
      <nav>
        <Link href="/">صفحهٔ اصلی</Link>
        <Link href="/privacy/">حریم خصوصی</Link>
        <Link href="/terms/">شرایط استفاده</Link>
      </nav>
      <h1>{title}</h1>
      <p className="legal-meta">آخرین به‌روزرسانی: ۲۳ آذر ۱۴۰۵</p>
      {children}
      <h2>تماس</h2>
      <p>برای هر پرسش دربارهٔ این صفحه به <a href={`mailto:${site.email}`}>{site.email}</a> ایمیل بزنید.</p>
    </main>
  );
}
