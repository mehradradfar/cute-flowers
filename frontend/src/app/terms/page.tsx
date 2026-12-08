import type { Metadata } from "next";
import { Legal } from "@/components/Legal";
export const metadata: Metadata = { title: "Terms of service" };
export default function Terms() {
  return (
    <Legal
      title="Terms of service"
      sections={[
        ["Orders", "By placing an order with Cute Flowers you confirm that the details you provide are accurate. An order is confirmed once payment is received or, for cash on delivery, once we confirm it with you."],
        ["Flowers and substitutions", "Flowers are natural products. We match the style, size and palette of each design, but individual stems may be substituted with flowers of equal or greater value depending on season and availability."],
        ["Delivery", "We deliver within Dubai in the slot you choose. If the recipient is unavailable, we will contact them and may leave the order with reception or reschedule, which may carry an extra fee."],
        ["Cancellations and refunds", "Orders can be cancelled free of charge up to 24 hours before delivery. If something isn't right, contact us within 24 hours of delivery with a photo and we will offer a replacement or refund."],
        ["Prices", "All prices are in UAE dirhams (AED) and include VAT. Delivery fees are shown at checkout."],
      ]}
    />
  );
}
