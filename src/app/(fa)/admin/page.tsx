import type { Metadata } from "next";
import AdminApp from "./AdminApp";
import { to } from "@/i18n/edition";

export const metadata: Metadata = {
  title: "پنل مدیریت",
  alternates: { canonical: to("/admin/") },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminPage() {
  return <AdminApp />;
}
