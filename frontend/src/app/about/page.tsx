import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { ParallaxImage } from "@/components/ParallaxImage";

export const metadata: Metadata = { title: "Our story" };

const values = [
  { t: "Fresh, always", d: "Stems are chosen every morning and arranged to order, never pre-made." },
  { t: "Soft and modern", d: "A gentle, charming style: loose hand-tied shapes, considered palettes, signature burgundy wrap." },
  { t: "Made personal", d: "From a single rose to a fully custom design, every order carries a hand-written card." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title="Delivering happiness through flowers"
        intro="Cute Flowers is a boutique flower shop in Meydan, Dubai, specialising in fresh flowers, elegant bouquets and customised floral arrangements for everyday moments and special occasions."
      />
      <section className="container-x">
        <ParallaxImage src="/images/hero-atelier.jpg" alt="A florist wrapping a bouquet in the Cute Flowers atelier" className="aspect-[16/9] rounded-[40px]" />
      </section>
      <section className="container-x grid grid-cols-1 gap-12 py-[clamp(80px,10vw,150px)] lg:grid-cols-2">
        <Reveal>
          <h2 className="h-display text-[clamp(38px,5vw,68px)] text-primary">A soft, charming and <span className="script">modern</span> florist</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="space-y-5 text-[17px] leading-relaxed text-ink-soft">
            <p>We started Cute Flowers with one simple idea: flowers should make people happy, from the moment they are ordered to long after they are delivered.</p>
            <p>That&apos;s why our boutique is designed around craft. Our florists hand-select every stem, compose each bouquet by hand and finish it in our signature burgundy wrap, so it feels as special to receive as it was to send.</p>
            <p>Whether it&apos;s a birthday, a thank-you, a new arrival or just because, we&apos;re here to help you say it beautifully.</p>
          </div>
        </Reveal>
      </section>
      <section className="bg-surface-low py-[clamp(80px,10vw,140px)]">
        <div className="container-x grid grid-cols-1 gap-5 md:grid-cols-3">
          {values.map((v, i) => (
            <Reveal key={v.t} delay={i * 0.1}>
              <div className="glass h-full rounded-[32px] p-8">
                <span className="script text-[44px] leading-none text-secondary">0{i + 1}</span>
                <h3 className="h-display mt-4 text-[28px] text-primary">{v.t}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{v.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="container-x grid grid-cols-1 items-center gap-10 py-[clamp(80px,10vw,150px)] lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[36px]">
          <Image src="/images/petal.jpg" alt="Macro of a burgundy petal" fill sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
        </div>
        <Reveal>
          <p className="eyebrow">Visit us</p>
          <h2 className="h-display mt-3 text-[clamp(38px,5vw,68px)] text-primary">Shop No. 9, Azizi Riviera 8, Meydan</h2>
          <p className="mt-5 text-[17px] leading-relaxed text-ink-soft">Drop by to choose your stems in person, or talk to our florists about a custom design for your event.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-primary">Contact us</Link>
            <Link href="/custom-order" className="btn btn-ghost">Design a bouquet</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
