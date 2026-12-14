import type { Metadata } from "next";
import AccountApp from "./AccountApp";

export const metadata: Metadata = {
  title: "پنل کاربری و ثبت سفارش",
  description: "ثبت‌نام، ورود، ثبت سفارش طراحی سایت و پیگیری وضعیت سفارش‌ها.",
  alternates: { canonical: "/account/" },
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountApp />;
}
