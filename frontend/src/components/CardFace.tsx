"use client";

import { useId } from "react";
import { Logo, LOGO_PATHS } from "./Logo";

/** Greeting-card covers from the Cute Flowers brand files (card & envelope, wrap pattern, business card, thank-you page). The message is printed inside. */
export const cardFaces = [
  { id: "signature", label: "Signature" },
  { id: "pattern", label: "Pattern" },
  { id: "pattern-light", label: "Light" },
  { id: "petal", label: "Petal" },
  { id: "roses", label: "Roses" },
] as const;

export type CardFaceId = (typeof cardFaces)[number]["id"] | "none";

function Pattern({ light }: { light: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <pattern id={id} width="30" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
          <g transform="translate(3 3) scale(0.1) translate(-252 -211)" fill={light ? "#380002" : "#ffffff"} opacity={light ? 0.13 : 0.12}>
            {LOGO_PATHS.map((d, i) => <path key={i} d={d} />)}
          </g>
        </pattern>
      </defs>
      <rect x="-20" y="-20" width="140" height="180" fill={`url(#${id})`} />
    </svg>
  );
}

/** A card cover, 5:7. Covers carry the logo only; the message is printed inside (see CardInside). */
export function CardFace({ face, className = "" }: { face: Exclude<CardFaceId, "none">; className?: string }) {
  const light = face === "pattern-light";
  return (
    <div className={`@container relative aspect-[5/7] overflow-hidden rounded-[10px] shadow-[0_14px_30px_-18px_rgba(56,0,2,0.55)] ${light ? "bg-white text-primary" : "bg-primary text-white"} ${className}`}>
      {face === "pattern" && <Pattern light={false} />}
      {face === "pattern-light" && <Pattern light />}
      {(face === "petal" || face === "roses") && (
        // eslint-disable-next-line @next/next/no-img-element -- tiny decorative card art
        <img src={face === "petal" ? "/images/petal.jpg" : "/images/card-roses.jpg"} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      {face === "roses" && <div className="absolute inset-0 bg-primary/25" />}
      <div className="relative flex h-full items-center justify-center">
        <Logo className="h-auto w-[52%]" />
      </div>
    </div>
  );
}

/** The inside of the card, from the brand file: burgundy edge, white page with a fine frame, message and a small logo. */
export function CardInside({ message, className = "" }: { message?: string; className?: string }) {
  const text = message?.trim();
  return (
    <div className={`@container relative aspect-[5/7] overflow-hidden rounded-[10px] bg-primary shadow-[0_14px_30px_-18px_rgba(56,0,2,0.55)] ${className}`}>
      <div className="absolute inset-[6%] bg-white">
        <div className="absolute inset-[4px] border border-primary/70" />
        <div className="relative flex h-full flex-col items-center justify-center px-[12%] pb-[20%] pt-[12%] text-center">
          {text ? (
            <p className="h-display line-clamp-8 text-[9.5cqw] leading-[1.25] break-words text-primary">{text}</p>
          ) : (
            <p className="text-[6.5cqw] italic text-primary/40">Your message appears here</p>
          )}
        </div>
        <Logo className="absolute bottom-[7%] left-1/2 h-auto w-[18%] -translate-x-1/2 text-primary/70" />
      </div>
    </div>
  );
}

/** Cover and inside together: the open card, inside in front, cover tucked behind. */
export function CardPair({ face, message, className = "" }: { face: Exclude<CardFaceId, "none">; message?: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0 origin-bottom-left -translate-x-[14%] -rotate-[7deg]"><CardFace face={face} /></div>
      <CardInside message={message} />
    </div>
  );
}
