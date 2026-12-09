"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/forms/form-alert";
import type { FormState } from "@/lib/form-state";
export function ExportButton() {
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<FormState>({ status: "idle" });
  async function download() {
    setPending(true); setState({ status: "idle" });
    try {
      const response = await fetch("/api/account/export", { cache: "no-store" });
      if (!response.ok || !response.headers.get("content-disposition")) throw new Error("We couldn’t download your data. Check your session and try again.");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a"); link.href = url; link.download = "staka-data.json"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setState({ status: "success", message: "Your download is ready. Keep this file private." });
    } catch (error) { setState({ status: "error", message: error instanceof Error ? error.message : "Download failed." }); }
    finally { setPending(false); }
  }
  return <div className="space-y-3"><FormAlert status={state.status} message={state.message} /><Button variant="outline" disabled={pending} onClick={download}>{pending ? "Preparing download…" : "Download my data"}</Button></div>;
}
