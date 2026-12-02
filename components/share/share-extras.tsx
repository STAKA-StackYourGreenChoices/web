"use client";

import { Check, Code2, Download, QrCode } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { embedCode } from "@/lib/share";

const linkClass =
  "inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-indigo underline decoration-indigo/40 underline-offset-4 hover:decoration-indigo sm:min-h-9";

/**
 * The extras under a live share link: images to post, a QR code (for a
 * stand or a printed tag), embed code for a website, and what is public.
 */
export function ShareExtras({
  kind,
  slug,
  origin,
  title,
}: {
  kind: "t" | "w";
  slug: string;
  origin: string;
  title: string;
}) {
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);
  const base = `/${kind}/${slug}`;

  const copyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(embedCode(origin, kind, slug, title));
      setCopied(true);
      toast.success("Embed code copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the embed code.");
    }
  };

  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <a href={`${base}/story`} download className={linkClass}>
          <Download className="size-4" aria-hidden />
          Story image
        </a>
        <a href={`${base}/square`} download className={linkClass}>
          <Download className="size-4" aria-hidden />
          Square image
        </a>
        <button type="button" onClick={() => setShowQr((value) => !value)} className={linkClass} aria-expanded={showQr}>
          <QrCode className="size-4" aria-hidden />
          {showQr ? "Hide QR code" : "QR code"}
        </button>
        <button type="button" onClick={copyEmbed} className={linkClass}>
          {copied ? <Check className="size-4" aria-hidden /> : <Code2 className="size-4" aria-hidden />}
          {copied ? "Embed code copied" : "Copy embed code"}
        </button>
      </div>

      {showQr && (
        <div className="flex flex-col items-start gap-3 rounded-lg border bg-paper p-4 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- a generated PNG from our own route */}
          <img src={`${base}/qr`} alt={`QR code for ${title}`} width={144} height={144} className="rounded-md border" />
          <div className="flex flex-col gap-2">
            <p className="text-sm text-ink-muted">Scanning it opens the same public link.</p>
            <Button asChild variant="outline" size="sm" className="self-start">
              <a href={`${base}/qr?download=1`} download>
                <Download aria-hidden />
                Download PNG
              </a>
            </Button>
          </div>
        </div>
      )}

      <p className="text-xs text-ink-muted">
        Public: your first name and the pieces shown. Never your email, phone or receipts. Stopping sharing turns off
        the link, the images and every embed.
      </p>
    </div>
  );
}
