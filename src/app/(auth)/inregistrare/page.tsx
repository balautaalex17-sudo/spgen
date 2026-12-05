import type { Metadata } from "next";
import { RegisterFlow } from "../_components/register-flow";

export const metadata: Metadata = { title: "Creează cont · Lobby" };

export default function Page() {
  return <RegisterFlow />;
}
