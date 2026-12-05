import { PatientApp } from "../terapeut/_overview/mobile/patient-app";

// The patient's app: the copied dashboard with its tabs (Overview, Plan, Marketplace, Meet, Help) on screens 768 px
// and wider, the phone layout (terapeut/_overview/mobile) below that. The open tab is the URL hash, e.g. /app#plan.
export default function Page() {
  return <PatientApp />;
}
