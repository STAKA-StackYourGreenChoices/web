import type { Metadata } from "next";
import Link from "next/link";
import { LegalLinks } from "@/components/legal-links";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create your account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = typeof query.next === "string" ? query.next : undefined;
  const login = next ? `/login?${new URLSearchParams({ next })}` : "/login";
  return (
    <>
      <h1 className="text-2xl font-semibold">Create your STAKA account</h1>
      <p className="mt-2 text-ink-muted">
        Start a digital tag for every piece you own.
      </p>
      <RegisterForm next={next} />
      <Link href={login} className="mt-4 inline-flex min-h-11 items-center underline">Use your phone number instead</Link>
      <p className="mt-5 text-sm text-ink-muted">Read how STAKA handles your information and the terms for using the service.</p>
      <LegalLinks />
      <p className="mt-8 text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href={login} className="font-medium text-indigo underline decoration-indigo/40 underline-offset-4 hover:decoration-indigo">
          Sign in
        </Link>
      </p>
    </>
  );
}
