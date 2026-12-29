"use client";

import { useRef, useState } from "react";
import { Save } from "lucide-react";
import type { Backend, Profile } from "@/lib/panel/types";
import { cleanPhone, errorMessage, fmtDay, phoneOk } from "@/app/_panel/ui";

export default function ProfileForm({ api, profile, onSaved }: { api: Backend; profile: Profile; onSaved: () => void }) {
  const [name, setName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.phone);
  const [sms, setSms] = useState(Boolean(profile.sms_ok));
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  type Field = "name" | "phone" | "pass" | "pass2";
  const [msg, setMsg] = useState<{ ok: boolean; text: string; at: "info" | "pass"; field?: Field } | null>(null);
  const [busy, setBusy] = useState(false);
  const refs = { name: useRef<HTMLInputElement>(null), phone: useRef<HTMLInputElement>(null), pass: useRef<HTMLInputElement>(null), pass2: useRef<HTMLInputElement>(null) };

  /** Error tied to one field: announced, linked to the field, and focus moves there. */
  function invalid(field: Field, text: string) {
    setMsg({ ok: false, text, at: field === "name" || field === "phone" ? "info" : "pass", field });
    refs[field].current?.focus();
  }
  const fieldProps = (field: Field) => {
    const bad = msg?.field === field;
    return { ref: refs[field], "aria-invalid": bad ? true : undefined, "aria-describedby": bad ? `profile-msg-${msg.at}` : undefined };
  };

  async function saveInfo(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return invalid("name", "نامت را بنویس (دست‌کم ۲ حرف).");
    const number = cleanPhone(phone);
    if (!phoneOk(number)) return invalid("phone", "شماره‌ی موبایل درست نیست؛ مثل 09121234567 بنویس یا خالی بگذار.");
    setBusy(true);
    try { await api.updateProfile({ full_name: name.trim(), phone: number, sms_ok: sms }); setPhone(number); setMsg({ ok: true, text: "ذخیره شد.", at: "info" }); onSaved(); }
    catch (err) { setMsg({ ok: false, text: errorMessage(err), at: "info" }); }
    setBusy(false);
  }
  async function savePass(e: React.FormEvent) {
    e.preventDefault();
    if (pass.length < 8) return invalid("pass", "رمز عبور باید دست‌کم ۸ حرف باشد.");
    if (pass.trim().toLowerCase() === profile.email.trim().toLowerCase()) return invalid("pass", "رمز عبور نباید با ایمیلت یکی باشد؛ رمز دیگری انتخاب کن.");
    if (pass !== pass2) return invalid("pass2", "تکرار رمز با خود رمز یکی نیست.");
    setBusy(true);
    try { await api.updatePassword(pass); setPass(""); setPass2(""); setMsg({ ok: true, text: "رمز عبور عوض شد.", at: "pass" }); }
    catch (err) { setMsg({ ok: false, text: errorMessage(err), at: "pass" }); }
    setBusy(false);
  }
  const note = (at: "info" | "pass") => msg?.at === at && <p id={`profile-msg-${at}`} className={msg.ok ? "p-notice p-success" : "p-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>;

  return <>
    <div className="p-page-head"><h1>حساب کاربری</h1><p>عضو از {fmtDay(profile.created_at)}</p></div>
    <div className="p-two-col">
      <form className="p-card" onSubmit={saveInfo} noValidate>
        <h2>اطلاعات تماس</h2>
        <label className="p-field"><span>ایمیل</span><input value={profile.email} dir="ltr" disabled /></label>
        <label className="p-field"><span>نام و نام خانوادگی</span><input {...fieldProps("name")} value={name} onChange={e => setName(e.target.value)} maxLength={80} autoComplete="name" dir="auto" /></label>
        <label className="p-field"><span>شماره موبایل</span><input {...fieldProps("phone")} value={phone} onChange={e => setPhone(e.target.value)} maxLength={30} dir="ltr" inputMode="tel" autoComplete="tel" /></label>
        <label className="p-check"><input type="checkbox" checked={sms} onChange={e => setSms(e.target.checked)} /> اجازه می‌دهم برایم پیامک بفرستید</label>
        {note("info")}
        <button type="submit" className="p-btn p-btn-primary" disabled={busy}><Save size={17} /> ذخیره</button>
      </form>
      <form className="p-card" onSubmit={savePass} noValidate>
        <h2>تغییر رمز عبور</h2>
        <label className="p-field"><span>رمز تازه</span><input {...fieldProps("pass")} type="password" value={pass} onChange={e => setPass(e.target.value)} dir="ltr" autoComplete="new-password" maxLength={72} /></label>
        <label className="p-field"><span>تکرار رمز تازه</span><input {...fieldProps("pass2")} type="password" value={pass2} onChange={e => setPass2(e.target.value)} dir="ltr" autoComplete="new-password" maxLength={72} /></label>
        {note("pass")}
        <button type="submit" className="p-btn p-btn-ghost" disabled={busy}>تغییر رمز</button>
      </form>
    </div>
  </>;
}
