import { Suspense } from "react";
import { REVIEWS } from "@/lib/data/sample";
import { ReviewScreen, ReviewSkeleton } from "../_components/review-screen";

/** Sample reviews are built ahead; recordings sent from a browser ("local-...") render on request. */
export function generateStaticParams() {
  return REVIEWS.map((r) => ({ id: r.id }));
}

async function Review({ params }: { params: PageProps<"/terapeut/analize/[id]">["params"] }) {
  const { id } = await params;
  return <ReviewScreen id={decodeURIComponent(id)} />;
}

export default function Page({ params }: PageProps<"/terapeut/analize/[id]">) {
  return (
    <Suspense fallback={<ReviewSkeleton />}>
      <Review params={params} />
    </Suspense>
  );
}
