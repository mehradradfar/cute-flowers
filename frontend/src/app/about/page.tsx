import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { ParallaxImage } from "@/components/ParallaxImage";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "Our story" };

export default async function AboutPage() {
  const { content, shop } = await getCatalog();
  const about = content.about;
  return (
    <>
      <PageHeader eyebrow="Our story" title={about.title} intro={about.intro} />
      <section className="container-x">
        <ParallaxImage src={about.image || "/images/hero-atelier.jpg"} alt="A Cute Flowers bouquet at sunset in the desert" className="aspect-[4/3] rounded-[28px] sm:aspect-[16/9] sm:rounded-[40px]" />
      </section>
      <section className="container-x grid grid-cols-1 gap-12 py-[clamp(80px,10vw,150px)] lg:grid-cols-2">
        <Reveal>
          <h2 className="h-display text-[clamp(38px,5vw,68px)] text-primary">Luxury isn&apos;t just seen. <span className="script">it&apos;s</span> felt</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="space-y-5 text-[16px] leading-relaxed text-ink-soft sm:text-[17px]">
            {about.story.map((para, i) => <p key={i}>{para}</p>)}
          </div>
        </Reveal>
      </section>
      <section className="bg-surface-low py-[clamp(80px,10vw,140px)]">
        <div className="container-x grid grid-cols-1 gap-5 md:grid-cols-3">
          {about.values.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.1}>
              <div className="glass h-full rounded-[28px] p-6 sm:rounded-[32px] sm:p-8">
                <span className="script text-[44px] leading-none text-secondary">0{i + 1}</span>
                <h3 className="h-display mt-4 text-[28px] text-primary">{v.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{v.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="container-x grid grid-cols-1 items-center gap-10 py-[clamp(80px,10vw,150px)] lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[36px]">
          <Image src="/images/products/brand-gift-bag-desert.jpg" alt="A Cute Flowers gift bag in the desert" fill sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
        </div>
        <Reveal>
          <p className="eyebrow">Visit us</p>
          <h2 className="h-display mt-3 text-[clamp(38px,5vw,68px)] text-primary">{shop.address.replace(/, Dubai$/, "")}</h2>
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
