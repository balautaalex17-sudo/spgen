import type { Metadata } from "next";
import { Profile } from "./profile";

export const metadata: Metadata = { title: "Profilul tău · Lobby" };

export default function Page() {
  return <Profile />;
}
