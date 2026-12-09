"use client";

import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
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
import { Textarea } from "@/components/ui/textarea";
import { setProductHidden } from "../../actions";

/** Hide a product that breaks the rules (with a reason for the audit log), or show it again. */
export function HideProduct({ productId, hidden }: { productId: string; hidden: boolean }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();

  const apply = (hide: boolean) =>
    startTransition(async () => {
      const result = await setProductHidden(productId, hide, reason);
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      toast.success(hide ? "Product hidden" : "Product visible again");
      router.refresh();
    });

  if (hidden) {
    return (
      <Button variant="outline" onClick={() => apply(false)} disabled={pending}>
        <Eye aria-hidden />
        Show again
      </Button>
    );
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="text-rust hover:text-rust" disabled={pending}>
          <EyeOff aria-hidden />
          Hide product
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hide this product?</AlertDialogTitle>
          <AlertDialogDescription>
            Scans and search stop finding it. Shoppers who already have it keep their tags. The brand can&apos;t undo
            this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <label htmlFor="hide-reason" className="text-sm font-medium">
          Reason (kept in the audit log)
        </label>
        <Textarea id="hide-reason" value={reason} maxLength={500} onChange={(event) => setReason(event.target.value)} />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => apply(true)}>Hide product</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
