import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          BookKeep
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create an account to get started.
        </p>
      </div>
      <SignUp />
    </main>
  );
}
