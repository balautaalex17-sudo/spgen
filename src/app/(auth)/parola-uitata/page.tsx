import type { Metadata } from "next";
import { ForgotFlow } from "../_components/forgot-flow";

export const metadata: Metadata = { title: "Resetează parola · Lobby" };

export default function Page() {
  return <ForgotFlow />;
}
