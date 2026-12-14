"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import type { Backend, Profile } from "@/lib/panel/types";
import { errorMessage, fmtDay, normalizeDigits, phoneOk } from "@/app/_panel/ui";

export default function ProfileForm({ api, profile, onSaved }: { api: Backend; profile: Profile; onSaved: () => void }) {
  const [name, setName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.phone);
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string; at: "info" | "pass" } | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveInfo(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setMsg({ ok: false, text: "نامت را بنویس.", at: "info" });
    const cleanPhone = normalizeDigits(phone.trim()).replace(/[\s-]/g, "");
    if (!phoneOk(cleanPhone)) return setMsg({ ok: false, text: "شمارهٔ موبایل درست نیست؛ مثل 09121234567 بنویس یا خالی بگذار.", at: "info" });
    setBusy(true);
    try { await api.updateProfile({ full_name: name.trim(), phone: cleanPhone }); setPhone(cleanPhone); setMsg({ ok: true, text: "ذخیره شد.", at: "info" }); onSaved(); }
    catch (err) { setMsg({ ok: false, text: errorMessage(err), at: "info" }); }
    setBusy(false);
  }
  async function savePass(e: React.FormEvent) {
    e.preventDefault();
    if (pass.length < 8) return setMsg({ ok: false, text: "رمز عبور باید دست‌کم ۸ نویسه باشد.", at: "pass" });
    if (pass !== pass2) return setMsg({ ok: false, text: "تکرار رمز با خود رمز یکی نیست.", at: "pass" });
    setBusy(true);
    try { await api.updatePassword(pass); setPass(""); setPass2(""); setMsg({ ok: true, text: "رمز عبور عوض شد.", at: "pass" }); }
    catch (err) { setMsg({ ok: false, text: errorMessage(err), at: "pass" }); }
    setBusy(false);
  }
  const note = (at: "info" | "pass") => msg?.at === at && <p className={msg.ok ? "p-notice p-success" : "p-error"} role="status">{msg.text}</p>;

  return <>
    <div className="p-page-head"><h1>حساب کاربری</h1><p>عضو از {fmtDay(profile.created_at)}</p></div>
    <div className="p-two-col">
      <form className="p-card" onSubmit={saveInfo}>
        <h2>اطلاعات تماس</h2>
        <label className="p-field"><span>ایمیل</span><input value={profile.email} dir="ltr" disabled /></label>
        <label className="p-field"><span>نام و نام خانوادگی</span><input value={name} onChange={e => setName(e.target.value)} maxLength={80} autoComplete="name" /></label>
        <label className="p-field"><span>شماره موبایل</span><input value={phone} onChange={e => setPhone(e.target.value)} maxLength={30} dir="ltr" inputMode="tel" autoComplete="tel" /></label>
        {note("info")}
        <button type="submit" className="p-btn p-btn-primary" disabled={busy}><Save size={17} /> ذخیره</button>
      </form>
      <form className="p-card" onSubmit={savePass}>
        <h2>تغییر رمز عبور</h2>
        <label className="p-field"><span>رمز تازه</span><input type="password" value={pass} onChange={e => setPass(e.target.value)} dir="ltr" autoComplete="new-password" maxLength={72} /></label>
        <label className="p-field"><span>تکرار رمز تازه</span><input type="password" value={pass2} onChange={e => setPass2(e.target.value)} dir="ltr" autoComplete="new-password" maxLength={72} /></label>
        {note("pass")}
        <button type="submit" className="p-btn p-btn-ghost" disabled={busy}>تغییر رمز</button>
      </form>
    </div>
  </>;
}
