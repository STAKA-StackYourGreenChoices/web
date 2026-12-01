"use client";

import { Check, Copy, ExternalLink, Link2, Loader2, Lock, Share2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/form-alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { WardrobeShareStatus } from "@/lib/types";
import { shareWardrobe, stopWardrobeSharing } from "../actions";

/** One link to every verified piece the shopper chose to show. */
export function WardrobeSharePanel({ status, origin }: { status: WardrobeShareStatus; origin: string }) {
  const [slug, setSlug] = useState(status.share?.slug);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setCanNativeShare(typeof navigator.share === "function"), 0);
    return () => clearTimeout(timer);
  }, []);

  if (!status.canShare) {
    return (
      <section aria-labelledby="wardrobe-share-title" className="mt-10 flex gap-3 rounded-xl border border-dashed border-line-strong p-5">
        <Lock className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden />
        <div>
          <h2 id="wardrobe-share-title" className="font-sans text-base font-semibold tracking-normal">
            Share your wardrobe once a piece is verified
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Your public wardrobe only ever shows pieces you&apos;ve proven you own.
          </p>
        </div>
      </section>
    );
  }

  const url = slug ? `${origin}/w/${slug}` : "";
  const text = "My wardrobe of verified pieces on STAKA.";
  const networks = [
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
    { name: "X", href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  ];

  const create = () =>
    startTransition(async () => {
      setError(undefined);
      const result = await shareWardrobe();
      if (result.status === "error" || !result.slug) {
        setError(result.message ?? "The link couldn't be created. Try again.");
        return;
      }
      setSlug(result.slug);
      toast.success("Wardrobe link ready");
    });

  const stop = () =>
    startTransition(async () => {
      const result = await stopWardrobeSharing();
      if (result.status === "error") {
        setError(result.message);
        return;
      }
      setSlug(undefined);
      toast.success("Wardrobe sharing turned off");
    });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the link and copy it yourself.");
    }
  };

  return (
    <section aria-labelledby="wardrobe-share-title" className="mt-10 flex flex-col gap-4 rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex gap-3">
        <Share2 className="mt-0.5 size-5 shrink-0 text-moss" aria-hidden />
        <div>
          <h2 id="wardrobe-share-title" className="font-sans text-base font-semibold tracking-normal">
            Share your wardrobe
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            One link to your {status.visiblePieces} verified {status.visiblePieces === 1 ? "piece" : "pieces"} on show.
            People see your first name, never your email. Hide a piece from its tag page.
          </p>
        </div>
      </div>
      <FormAlert status={error ? "error" : "idle"} message={error} />

      {!slug ? (
        <Button onClick={create} disabled={pending} className="self-start">
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Link2 aria-hidden />}
          {pending ? "Creating link…" : "Create wardrobe link"}
        </Button>
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="wardrobe-url" className="sr-only">Wardrobe link</label>
            <Input id="wardrobe-url" readOnly value={url} onFocus={(event) => event.currentTarget.select()} className="tabular text-sm" />
            <Button variant="outline" onClick={copy} className="shrink-0">
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {canNativeShare && (
              <Button
                onClick={() => navigator.share({ title: "My STAKA wardrobe", text, url }).catch(() => undefined)}
              >
                <Share2 aria-hidden />
                Share…
              </Button>
            )}
            {networks.map((network) => (
              <Button key={network.name} asChild variant="outline" size="sm">
                <a href={network.href} target="_blank" rel="noopener noreferrer">
                  {network.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            ))}
          </div>
          <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <a
              href={`/w/${slug}`}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-indigo underline decoration-indigo/40 underline-offset-4 sm:min-h-9"
            >
              <ExternalLink className="size-4" aria-hidden />
              See what others see
            </a>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="self-start text-rust hover:bg-rust/8 hover:text-rust" disabled={pending}>
                  Stop sharing
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Stop sharing your wardrobe?</AlertDialogTitle>
                  <AlertDialogDescription>
                    The link stops working for everyone. You can share again later with a new link.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep sharing</AlertDialogCancel>
                  <AlertDialogAction onClick={stop}>Stop sharing</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </>
      )}
    </section>
  );
}
