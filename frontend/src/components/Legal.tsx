import { PageHeader } from "./PageHeader";
import type { LegalDoc } from "@/lib/content";

export function Legal({ doc }: { doc: LegalDoc }) {
  const updated = new Date(doc.updated).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <>
      <PageHeader eyebrow={`Last updated ${updated}`} title={doc.title} />
      <section className="container-x pb-20 sm:pb-28">
        <div className="max-w-3xl space-y-8 sm:space-y-10">
          {doc.sections.map((s, i) => (
            <div key={i}>
              {s.heading && <h2 className="h-display text-[24px] text-primary sm:text-[28px]">{s.heading}</h2>}
              {s.text.split("\n\n").map((para, j) => (
                <p key={j} className="mt-3 text-[15px] leading-relaxed text-ink-soft sm:text-[16px]">{para}</p>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
