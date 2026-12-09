"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { api, apiEnabled } from "@/lib/api";

export function Newsletter() {
  const [done, setDone] = useState(false);
  return (
    <form
      data-error-group="Enter your email to subscribe."
      data-error-tone="light"
      className="mt-8 flex max-w-sm items-center gap-2 rounded-full border border-white/20 bg-white/10 p-1.5 pl-5 backdrop-blur-xl"
      onSubmit={async (e) => {
        e.preventDefault();
        const email = new FormData(e.currentTarget).get("email");
        if (apiEnabled) await api("newsletter", { body: { email } }).catch(() => {});
        setDone(true);
      }}
    >
      <label htmlFor="nl" className="sr-only">Email address</label>
      <input id="nl" name="email" type="email" required placeholder="Your email for new collections" className="min-w-0 flex-1 bg-transparent text-[15px] text-white placeholder:text-white/50 focus:outline-none" />
      <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-primary transition-transform hover:scale-105" aria-label="Subscribe">
        {done ? <Check size={18} /> : <ArrowRight size={18} />}
      </button>
    </form>
  );
}
