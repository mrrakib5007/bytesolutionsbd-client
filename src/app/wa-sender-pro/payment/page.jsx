import { Anek_Bangla } from "next/font/google";
import WaPaymentClient from "./WaPaymentClient";

const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "পেমেন্ট গেটওয়ে - WA Sender Pro | Byte Solutions BD",
  description:
    "WA Sender Pro অর্ডার সম্পন্ন করতে নিরাপদ পেমেন্ট গেটওয়েতে আপনার পেমেন্ট তথ্য দিন।",
  robots: { index: false, follow: false },
};

export default function WaSenderProPaymentPage() {
  return (
    <div className={anekBangla.className}>
      <WaPaymentClient />
    </div>
  );
}
