import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          BookKeep
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to track your money.
        </p>
      </div>
      <SignIn />
    </main>
  );
}
