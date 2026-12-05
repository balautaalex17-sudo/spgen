import type { Metadata } from "next";
import { BodyProfileForm } from "../_components/body-profile-form";

export const metadata: Metadata = { title: "Datele tale · Lobby" };

export default function Page() {
  return <BodyProfileForm />;
}
