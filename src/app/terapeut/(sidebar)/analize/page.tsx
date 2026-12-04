import { redirect } from "next/navigation";
import { REVIEWS } from "@/lib/data/sample";

/** /terapeut/analize opens the first set waiting for review. */
export default function Page() {
  redirect(`/terapeut/analize/${REVIEWS[0].id}`);
}
