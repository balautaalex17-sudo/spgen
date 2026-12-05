import { notFound } from "next/navigation";
import { OVERVIEW_PATIENTS, type OverviewPatientId } from "../../_overview/model";
import { PatientOverview } from "../../_overview/overview";

export function generateStaticParams() {
  return OVERVIEW_PATIENTS.map((id) => ({ id }));
}

/** One patient's dashboard (the copy of docs/plan/inspo/goal-patient-dashboard.png), moved here from /terapeut. */
export default async function Page({ params }: PageProps<"/terapeut/pacient/[id]">) {
  const { id } = await params;
  if (!(OVERVIEW_PATIENTS as readonly string[]).includes(id)) notFound();
  return <PatientOverview patient={id as OverviewPatientId} />;
}
