import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EXERCISES, exerciseBySlug } from "@/lib/data/catalog";
import { ExerciseDemo } from "../_components/exercise-demo";

export function generateStaticParams() {
  return EXERCISES.map((e) => ({ slug: e.slug }));
}

export default function Page({ params }: PageProps<"/exercitiu/[slug]">) {
  return (
    <Suspense fallback={<DemoFallback />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!exerciseBySlug(slug)) notFound();
  return <ExerciseDemo slug={slug} />;
}

/** The planned layout while the page streams in. */
function DemoFallback() {
  return (
    <div className="grid gap-5 pt-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6 lg:pt-6" aria-busy>
      <div className="space-y-4">
        <div className="h-9 w-2/3 animate-pulse rounded-full bg-sunken" />
        <div className="h-[380px] animate-pulse rounded-3xl bg-sunken lg:h-[560px]" />
      </div>
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-3xl bg-white" />
        <div className="h-64 animate-pulse rounded-3xl bg-white" />
      </div>
    </div>
  );
}
