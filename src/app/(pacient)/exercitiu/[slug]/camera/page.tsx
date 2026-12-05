import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EXERCISES, exerciseBySlug } from "@/lib/data/catalog";
import { CameraSession } from "../../_components/camera-session";
import { ProOnly } from "../../_components/pro-only";

export function generateStaticParams() {
  return EXERCISES.map((e) => ({ slug: e.slug }));
}

export default function Page({ params }: PageProps<"/exercitiu/[slug]/camera">) {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-50 bg-[#12100e]" aria-busy />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!exerciseBySlug(slug)) notFound();
  return (
    <ProOnly slug={slug}>
      <CameraSession slug={slug} />
    </ProOnly>
  );
}
