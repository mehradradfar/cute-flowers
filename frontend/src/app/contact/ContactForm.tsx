"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  return (
    <div className="glass relative overflow-hidden rounded-[32px] p-7 sm:p-9">
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="ok" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[380px] flex-col items-center justify-center text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white"><Check size={28} /></span>
            <p className="h-display mt-5 text-[32px] text-primary">Message ready</p>
            <p className="mt-2 max-w-sm text-[15px] text-ink-soft">In this preview messages aren&apos;t sent yet. Once the back end is connected, our team will reply within a few hours.</p>
            <button onClick={() => setSent(false)} className="btn btn-ghost mt-6">Write another</button>
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0 }} onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="grid gap-5 sm:grid-cols-2">
            <h2 className="h-display text-[30px] text-primary sm:col-span-2">Send us a note</h2>
            <div><label className="label" htmlFor="cn">Name</label><input id="cn" required className="field" autoComplete="name" /></div>
            <div><label className="label" htmlFor="cp">Mobile</label><input id="cp" type="tel" className="field" placeholder="05X XXX XXXX" autoComplete="tel" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="ce">Email</label><input id="ce" type="email" required className="field" autoComplete="email" /></div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="ct">Topic</label>
              <select id="ct" className="field"><option>An existing order</option><option>Custom bouquet</option><option>Events & weddings</option><option>Corporate gifting</option><option>Something else</option></select>
            </div>
            <div className="sm:col-span-2"><label className="label" htmlFor="cmsg">Message</label><textarea id="cmsg" required className="field" /></div>
            <div className="sm:col-span-2"><button className="btn btn-primary h-14 px-8">Send message</button></div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
