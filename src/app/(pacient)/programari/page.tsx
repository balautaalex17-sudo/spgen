import type { Metadata } from "next";
import { Booking } from "./booking";

export const metadata: Metadata = { title: "Ședințe live cu fizioterapeutul · Lobby" };

export default function Page() {
  return <Booking />;
}
