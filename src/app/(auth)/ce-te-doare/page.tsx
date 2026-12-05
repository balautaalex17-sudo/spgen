import type { Metadata } from "next";
import { PainIntake } from "../_components/pain-intake";

export const metadata: Metadata = { title: "Ce te doare? · Lobby" };

/** Sign-up step 3 (account → body data → here → plan): a diagnosis or the sore area, the recommended exercises. */
export default function Page() {
  return <PainIntake />;
}
