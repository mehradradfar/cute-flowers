import type { Metadata } from "next";
import { CheckoutFlow } from "./CheckoutFlow";
export const metadata: Metadata = { title: "Checkout" };
export default function CheckoutPage() {
  return <CheckoutFlow />;
}
