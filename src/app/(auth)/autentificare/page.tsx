import type { Metadata } from "next";
import { LoginForm } from "../_components/login-form";

export const metadata: Metadata = { title: "Intră în cont · Lobby" };

export default function Page() {
  return <LoginForm />;
}
