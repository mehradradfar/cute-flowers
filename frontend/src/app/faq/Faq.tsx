"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";

const qa = [
  ["Do you deliver on the same day?", "Yes. Orders placed before 6pm are delivered the same day anywhere in Dubai, in the time slot you choose at checkout."],
  ["Which areas do you deliver to?", "We deliver across Dubai. For deliveries to other emirates, please contact us on WhatsApp before ordering."],
  ["Can I choose a delivery time?", "You can choose a 3-hour slot: 9am–12pm, 12–3pm, 3–6pm or 6–9pm. Our driver will call the recipient if needed."],
  ["Will the flowers look exactly like the photo?", "We always match the style, size and palette shown. Individual stems may vary with the season to make sure every bouquet is as fresh as possible."],
  ["Can I add a personal message?", "Of course. Every order includes a free hand-written card. Add your message on the product page or at checkout."],
  ["How do custom bouquets work?", "Choose a budget, then pick one way to design it: leave it entirely to our florist, choose a colour palette, or choose the flowers you love. We'll send you a photo before delivery."],
  ["How should I care for my flowers?", "Trim the stems at an angle, place them in fresh cool water and change it every two days. Keep them away from direct sunlight and AC vents."],
  ["What is your refund policy?", "If anything isn't right with your order, message us within 24 hours of delivery with a photo and we'll make it right with a replacement or refund."],
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="divide-y divide-primary/10 border-y border-primary/10">
      {qa.map(([q, a], i) => (
        <li key={q}>
          <button className="flex w-full items-center justify-between gap-6 py-6 text-left" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
            <span className="text-[18px] font-semibold">{q}</span>
            <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary"><Plus size={18} /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                <p className="max-w-2xl pb-6 text-[16px] leading-relaxed text-ink-soft">{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}
