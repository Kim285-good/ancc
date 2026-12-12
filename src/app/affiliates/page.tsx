import { redirect } from "next/navigation";
import { affiliates } from "@/config/site";

/** /affiliates 로 들어오면 첫 번째 부설기관 페이지로 보냅니다. */
export default function AffiliatesIndex() {
  redirect(`/affiliates/${affiliates[0].slug}`);
}
