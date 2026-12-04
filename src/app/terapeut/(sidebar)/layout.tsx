import { TherapistShell } from "@/components/shell/therapist-shell";

export default function SidebarLayout({ children }: { children: React.ReactNode }) {
  return <TherapistShell>{children}</TherapistShell>;
}
