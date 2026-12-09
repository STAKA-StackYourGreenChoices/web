"use client";
import { useState } from "react";
import { OtpForm } from "@/components/forms/otp-form";
import { Button } from "@/components/ui/button";
import { LoginForm } from "./login-form";
export function SignInMethod({ next }: { next?: string }) {
  const [method, setMethod] = useState("phone");
  return <><div className="mt-6 flex gap-2" aria-label="Sign-in method">
    <Button aria-pressed={method === "phone"} variant={method === "phone" ? "default" : "outline"} onClick={() => setMethod("phone")}>Phone</Button>
    <Button aria-pressed={method === "email"} variant={method === "email" ? "default" : "outline"} onClick={() => setMethod("email")}>Email</Button>
  </div>{method === "phone" ? <OtpForm next={next} /> : <LoginForm next={next} />}</>;
}
