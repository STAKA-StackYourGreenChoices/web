"use client";

import { Check, Copy, Eye } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Codes are hidden until tapped, so they don't show on a shared screen. */
export function VoucherCode({ code, expired }: { code: string; expired: boolean }) {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!shown) {
    return (
      <Button variant="outline" onClick={() => setShown(true)}>
        <Eye aria-hidden />
        Show code
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className={cn("rounded-md border bg-paper px-3 py-2 font-mono tracking-wider", expired && "text-ink-muted line-through")}>{code}</span>
      <Button
        variant="ghost"
        size="sm"
        aria-label="Copy code"
        onClick={async () => {
          await navigator.clipboard.writeText(code).catch(() => undefined);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
    </div>
  );
}
