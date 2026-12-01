"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { requestCode, verifyCode } from "@/app/(auth)/otp-actions";
import type { OtpState } from "@/lib/otp";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TextField } from "./text-field";
import { FormAlert } from "./form-alert";

export function OtpForm({ mode = "login", next }: { mode?: "login" | "link"; next?: string }) {
  const [phone, setPhone] = useState("+91");
  const [state, setState] = useState<OtpState>({ status: "idle" });
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [now, setNow] = useState(0);
  const [pending, start] = useTransition();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const seconds = state.resendAt ? Math.max(0, Math.ceil((state.resendAt - now) / 1000)) : 0;
  function send() { start(async () => {
    const result = await requestCode(mode, phone);
    setNow(Date.now());
    setState(previous => result.challengeId ? result : { ...previous, ...result });
    if (result.challengeId) setDigits(Array(6).fill(""));
  }); }
  function fill(index: number, value: string) {
    const numbers = value.replace(/\D/g, "").slice(0, 6 - index).split("");
    setDigits(previous => { const updated = [...previous]; if (!numbers.length) updated[index] = "";
      numbers.forEach((digit, offset) => updated[index + offset] = digit); return updated; });
    inputs.current[Math.min(5, index + numbers.length)]?.focus();
  }
  return <div className="mt-6 max-w-xl space-y-5">
    <FormAlert status={state.status} message={state.message} />
    {!state.challengeId ? <form onSubmit={event => { event.preventDefault(); send(); }} className="space-y-5">
      <TextField name="phone" label="Phone number" type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} required hint="Include the country code, for example +919876543210." />
      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send code"}</Button>
    </form> : <>
      <p className="text-sm text-ink-muted">Enter the code sent to {state.phone}. It expires after five minutes.</p>
      <form action={data => start(async () => {
        const result = await verifyCode(mode, data);
        if (mode === "link" && result.status === "success") { setState(result); router.refresh(); }
        else setState(previous => ({ ...previous, ...result }));
      })} className="space-y-5">
        <input type="hidden" name="challengeId" value={state.challengeId} /><input type="hidden" name="code" value={digits.join("")} /><input type="hidden" name="next" value={next ?? ""} />
        <fieldset><legend className="mb-2 text-sm font-medium">Six-digit code</legend><div className="flex gap-2">
          {digits.map((digit, index) => <Input key={index} ref={element => { inputs.current[index] = element; }}
            aria-label={`Code digit ${index + 1}`} inputMode="numeric" autoComplete={index === 0 ? "one-time-code" : "off"}
            className="h-12 min-w-0 flex-1 text-center text-lg tabular-nums" value={digit}
            onChange={event => fill(index, event.target.value)}
            onPaste={event => { event.preventDefault(); fill(index, event.clipboardData.getData("text")); }}
            onKeyDown={event => { if (event.key === "Backspace" && !digit && index) inputs.current[index - 1]?.focus(); }} />)}
        </div></fieldset>
        {state.nameRequired && <TextField name="name" label="Your name" autoComplete="name" required maxLength={100} />}
        <Button type="submit" disabled={pending || digits.join("").length !== 6}>{pending ? "Checking…" : state.nameRequired ? "Create account" : "Verify code"}</Button>
      </form>
      <div className="flex flex-wrap gap-3"><Button variant="outline" disabled={pending || seconds > 0} onClick={send}>{seconds > 0 ? `Resend in ${seconds}s` : "Resend code"}</Button>
        <Button variant="ghost" disabled={pending} onClick={() => { setState({ status: "idle" }); setDigits(Array(6).fill("")); }}>Change number</Button></div>
    </>}
  </div>;
}
