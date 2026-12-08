import { PageHeader } from "./PageHeader";

export function Legal({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <>
      <PageHeader eyebrow="Last updated December 2026" title={title} />
      <section className="container-x pb-28">
        <p className="mb-10 max-w-3xl rounded-2xl bg-tertiary-container p-4 text-[14px] text-ink-soft">Draft for review. Please have this text checked against UAE requirements before launch.</p>
        <div className="max-w-3xl space-y-10">
          {sections.map(([h, b]) => (
            <div key={h}>
              <h2 className="h-display text-[28px] text-primary">{h}</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{b}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
