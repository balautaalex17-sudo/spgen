import { PatientOverview } from "../terapeut/_overview/overview";

// The patient's app: the copied dashboard with six tabs (Overview, Plan, Marketplace, Prevention, Help, Meet).
// The open tab is the URL hash, e.g. /app#plan.
export default function Page() {
  return <PatientOverview who="pacient" />;
}
