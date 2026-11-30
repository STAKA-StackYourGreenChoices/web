"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section role="alert" className="space-y-4 py-8"><h1 className="text-2xl font-semibold">We couldn’t load this page</h1><p>Please try again. If your session has ended, sign in again.</p><Button onClick={reset}>Try again</Button><a className="ml-4 underline" href="/login">Sign in</a></section>;
}
