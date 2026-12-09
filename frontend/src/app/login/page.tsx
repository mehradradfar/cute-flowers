"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { api, apiEnabled, auth } from "@/lib/api";

const DIGITS = 6;

export default function LoginPage() {
  const [stage, setStage] = useState<"id" | "code">("id");
  const [id, setId] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(DIGITS).fill(""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiEnabled) return setStage("code");
    void run(async () => {
      const r = await api<{ debug_code?: string }>("auth/code", { body: { identifier: id } });
      if (r.debug_code) console.info("Development login code:", r.debug_code);
      setDigits(Array(DIGITS).fill(""));
      setStage("code");
    });
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiEnabled) return router.push("/profile");
    void run(async () => {
      const r = await api<{ token: string }>("auth/verify", { body: { identifier: id, code: digits.join("") } });
      auth.set(r.token);
      router.push("/profile");
    });
  };

  const setDigit = (i: number, value: string, el: HTMLInputElement) => {
    const clean = value.replace(/\D/g, "");
    if (clean.length > 1) {
      // pasted the whole code
      const all = clean.slice(0, DIGITS).split("");
      setDigits(Array.from({ length: DIGITS }, (_, j) => all[j] ?? ""));
      return;
    }
    setDigits((d) => d.map((x, j) => (j === i ? clean : x)));
    if (clean && el.nextElementSibling) (el.nextElementSibling as HTMLInputElement).focus();
  };

  const errorBox = error && <p role="alert" className="mt-4 rounded-2xl bg-primary/8 px-4 py-3 text-[14px] font-medium text-primary">{error}</p>;
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 py-28">
      <Image src="/images/hero-peonies.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#380002]/30 to-[#380002]/60" />
      <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="glass-strong relative w-full max-w-[420px] rounded-[36px] p-8 sm:p-10">
        <Link href="/" className="inline-flex items-center gap-1 text-[14px] text-ink-soft hover:text-primary"><ChevronLeft size={16} /> Home</Link>
        <Logo className="mx-auto mt-4 h-16 w-auto text-primary" />
        <AnimatePresence mode="wait">
          {stage === "id" ? (
            <motion.form key="id" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={sendCode} className="mt-6">
              <h1 className="h-display text-[32px] text-primary">Log in or register</h1>
              <p className="mt-1 text-[14px] text-ink-soft">Enter your mobile number or email. We&apos;ll send you a one-time code.</p>
              <label className="label mt-6" htmlFor="uid">Mobile or email</label>
              <input id="uid" required className="field" value={id} onChange={(e) => setId(e.target.value)} placeholder="05X XXX XXXX or you@email.com" autoComplete="username" />
              {errorBox}
              <button className="btn btn-primary mt-4 h-13 w-full" disabled={busy}>{busy ? "Sending…" : "Continue"}</button>
              {!apiEnabled && (<>
              <div className="my-5 flex items-center gap-3 text-[13px] text-ink-soft"><span className="h-px flex-1 bg-primary/15" />or<span className="h-px flex-1 bg-primary/15" /></div>
              <button type="button" className="btn btn-ghost w-full bg-white">
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
                Continue with Google
              </button>
              </>)}
              <p className="mt-5 text-center text-[12px] text-ink-soft">Creating an account means you accept our <Link href="/terms" className="underline">terms and conditions</Link>.</p>
            </motion.form>
          ) : (
            <motion.form key="code" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={verify} className="mt-6">
              <h1 className="h-display text-[32px] text-primary">Enter your code</h1>
              <p className="mt-1 text-[14px] text-ink-soft">We sent a 6-digit code to <b>{id}</b>.</p>
              <div className="mt-6 flex justify-between gap-2" data-error-group="Enter the 6-digit code we sent you.">
                {digits.map((d, i) => (
                  <input key={i} aria-label={`Digit ${i + 1}`} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} value={d} required={apiEnabled} className="field h-14 w-full px-0 text-center text-[20px] font-semibold"
                    onChange={(e) => setDigit(i, e.target.value, e.currentTarget)}
                    onKeyDown={(e) => { if (e.key === "Backspace" && !d && e.currentTarget.previousElementSibling) (e.currentTarget.previousElementSibling as HTMLInputElement).focus(); }} />
                ))}
              </div>
              {errorBox}
              <button className="btn btn-primary mt-6 w-full" disabled={busy}>{busy ? "Checking…" : "Verify and continue"}</button>
              <button type="button" onClick={() => { setStage("id"); setError(null); }} className="mt-3 w-full text-center text-[14px] font-medium text-primary">Use a different number or email</button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
