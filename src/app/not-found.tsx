import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import "./home-v2.css";
import "./brand-theme.css";

export const metadata: Metadata = { title: "صفحه پیدا نشد", robots: { index: false, follow: true } };

export default function NotFound() {
  return <main className="studio-home not-found-page" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "48px 24px", textAlign: "center" }}>
    <div>
      <p dir="ltr" style={{ letterSpacing: ".3em", opacity: .7 }}>ERROR / 404</p>
      <h1 style={{ fontSize: "clamp(2rem, 6vw, 4rem)", margin: "12px 0" }}>این صفحه <em>پیدا نشد.</em></h1>
      <p style={{ opacity: .8, marginBottom: 28 }}>شاید آدرس تغییر کرده باشد. از صفحهٔ اصلی یا دموساز ادامه بده.</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link href="/" className="v2-primary">صفحهٔ اصلی <ArrowUpLeft size={18}/></Link>
        <Link href="/demo/" className="v2-ghost">ساخت دموی سایت</Link>
      </div>
    </div>
  </main>;
}
