import { PatientShell } from "@/components/shell/patient-shell";

export default function PatientLayout({ children }: LayoutProps<"/">) {
  return <PatientShell>{children}</PatientShell>;
}
