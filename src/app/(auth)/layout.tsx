import { Logo } from "@/components/shell/bits";

/** Frame for sign-in, sign-up and password reset: logo and one centered card. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
        <Logo />
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pt-6 pb-16 sm:pt-14">
        <div className="w-full max-w-[420px] rounded-3xl border border-hair bg-white p-6 sm:p-8">{children}</div>
      </main>
    </div>
  );
}
