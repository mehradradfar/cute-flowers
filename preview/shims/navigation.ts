import { useMemo } from "react";
import { navigate, useLocation } from "./router";

export const usePathname = () => useLocation().path;
export const useSearchParams = () => {
  const { query } = useLocation();
  return useMemo(() => new URLSearchParams(query), [query]);
};
export const useRouter = () => ({ push: navigate, replace: navigate, back: () => navigate("/"), refresh: () => {}, prefetch: () => {} });
export function notFound(): never {
  throw new Error("NEXT_NOT_FOUND");
}
