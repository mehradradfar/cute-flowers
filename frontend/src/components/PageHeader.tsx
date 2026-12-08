import { SplitWords, Reveal } from "./Reveal";

export function PageHeader({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-10 pt-36 sm:pt-44">
      <div className="pointer-events-none absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full bg-blush/50 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 top-20 h-[380px] w-[380px] rounded-full bg-tertiary-container blur-[100px]" />
      <div className="container-x relative">
        {eyebrow && <Reveal><p className="eyebrow">{eyebrow}</p></Reveal>}
        <h1 className="h-display mt-3 max-w-4xl text-[clamp(44px,7vw,92px)] text-primary">
          <SplitWords text={title} immediate />
        </h1>
        {intro && (
          <Reveal delay={0.25}>
            <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-ink-soft">{intro}</p>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
