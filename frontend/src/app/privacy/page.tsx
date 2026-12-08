import type { Metadata } from "next";
import { Legal } from "@/components/Legal";
export const metadata: Metadata = { title: "Privacy policy" };
export default function Privacy() {
  return (
    <Legal
      title="Privacy policy"
      sections={[
        ["What we collect", "We collect the details needed to fulfil your order: your name, contact details, the recipient's name, address and phone number, and your card message."],
        ["How we use it", "Your information is used to prepare and deliver orders, to send order updates, and, if you opt in, to share new collections. We never sell your data."],
        ["Payments", "Card payments are processed by our payment provider. Cute Flowers does not store full card numbers."],
        ["Your choices", "You can ask us to update or delete your personal information at any time by contacting us on WhatsApp or through the contact page."],
        ["Cookies", "We use essential cookies to keep your bag and account working, and may use analytics cookies to improve the site."],
      ]}
    />
  );
}
