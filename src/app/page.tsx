import { redirect } from "next/navigation";

/** There is no landing page: the root sends people to sign in. */
export default function Home() {
  redirect("/autentificare");
}
