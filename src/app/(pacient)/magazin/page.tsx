import type { Metadata } from "next";
import { ShopScreen } from "./_components/shop-screen";

export const metadata: Metadata = { title: "Magazinul · Lobby" };

export default function Page() {
  return <ShopScreen />;
}
