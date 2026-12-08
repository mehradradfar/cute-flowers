// In-memory router used only by the design preview (the artifact viewer allows no URL routing).
import { useSyncExternalStore } from "react";

type Loc = { path: string; query: string };
let loc: Loc = { path: "/", query: "" };
const subs = new Set<() => void>();

export function navigate(href: string) {
  const [p, q = ""] = href.split("?");
  let path = p || "/";
  if (path.length > 1) path = path.replace(/\/+$/, "");
  loc = { path, query: q };
  subs.forEach((s) => s());
}
export function useLocation() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => loc,
    () => loc,
  );
}
