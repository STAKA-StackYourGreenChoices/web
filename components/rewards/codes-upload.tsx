"use client";

import { Upload } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadVoucherCodes } from "@/lib/brand-reward-actions";
import type { CodeUploadReport } from "@/lib/types";

/** Adds voucher codes from a CSV with a "code" column and an optional "expires_at". */
export function CodesUpload({ brandId, rewardId }: { brandId: string; rewardId: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>();
  const [report, setReport] = useState<CodeUploadReport>();
  const [pending, startTransition] = useTransition();

  const upload = () =>
    startTransition(async () => {
      if (!file) return;
      setError(undefined);
      const form = new FormData();
      form.append("file", file);
      const result = await uploadVoucherCodes(brandId, rewardId, form);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setReport(result.report);
      toast.success(`${result.report.added} codes added`);
    });

  return (
    <section aria-labelledby="codes-title" className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <h2 id="codes-title" className="font-sans text-base font-semibold tracking-normal">Add voucher codes</h2>
      <p className="text-sm text-ink-muted">
        A CSV with a <code>code</code> column and, if codes expire, <code>expires_at</code> (e.g. 2027-03-31). Codes
        are stored encrypted; each one goes to one shopper.
      </p>
      <FormAlert status={error ? "error" : "idle"} message={error} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="codes-file" className="sr-only">CSV of codes</label>
        <Input id="codes-file" type="file" accept=".csv,text/csv" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        <Button onClick={upload} disabled={!file || pending} className="shrink-0">
          <Upload aria-hidden />
          {pending ? "Uploading…" : "Upload codes"}
        </Button>
      </div>
      {report && (
        <div className="text-sm">
          <p>
            {report.added} added, {report.duplicates} already there.
          </p>
          {report.errors.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-rust">
              {report.errors.slice(0, 20).map((item) => (
                <li key={item.row}>
                  Line {item.row}: {item.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
