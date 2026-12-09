"use client";

import { useId } from "react";
import { Logo, LOGO_PATHS } from "./Logo";

/** Greeting-card faces from the Cute Flowers brand files (card & envelope, wrap pattern, business card, thank-you page). */
export const cardFaces = [
  { id: "signature", label: "Signature" },
  { id: "framed", label: "Framed" },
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

/** One card face, 5:7. With `message`, shows the message as it would be printed on the card. */
export function CardFace({ face, message, className = "" }: { face: Exclude<CardFaceId, "none">; message?: string; className?: string }) {
  const dark = face !== "framed" && face !== "pattern-light";
  const text = message?.trim();
  return (
    <div className={`@container relative aspect-[5/7] overflow-hidden rounded-[10px] shadow-[0_14px_30px_-18px_rgba(56,0,2,0.55)] ${face === "pattern-light" ? "bg-white text-primary" : face === "framed" ? "bg-primary text-primary" : "bg-primary text-white"} ${className}`}>
      {face === "pattern" && <Pattern light={false} />}
      {face === "pattern-light" && <Pattern light />}
      {(face === "petal" || face === "roses") && (
        // eslint-disable-next-line @next/next/no-img-element -- tiny decorative card art
        <img src={face === "petal" ? "/images/petal.jpg" : "/images/card-roses.jpg"} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      {face === "roses" && <div className="absolute inset-0 bg-primary/25" />}
      {face === "framed" && (
        <div className="absolute inset-[6%] bg-white">
          <div className="absolute inset-[4px] border border-primary/70" />
        </div>
      )}
      <div className="relative flex h-full flex-col items-center justify-center px-[15%] pb-[22%] pt-[14%] text-center">
        {text ? (
          <p className={`h-display line-clamp-7 text-[9cqw] leading-[1.25] break-words ${face === "framed" || face === "pattern-light" ? "text-primary" : "text-white"}`} style={{ textShadow: dark ? "0 1px 8px rgba(0,0,0,0.25)" : undefined }}>{text}</p>
        ) : (
          <Logo className="h-auto w-[52%]" />
        )}
      </div>
      {text && <Logo className={`absolute bottom-[6%] left-1/2 h-auto w-[18%] -translate-x-1/2 ${dark ? "text-white/80" : "text-primary/70"}`} />}
    </div>
  );
}
