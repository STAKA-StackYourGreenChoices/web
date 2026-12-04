"use client";

import { FileCheck2 } from "lucide-react";
import { useActionState } from "react";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { uploadCertificate } from "@/lib/brand-catalog-actions";
import { idle } from "@/lib/form-state";

/** "Verified by" figures carry the certifier's certificate, kept private. */
export function CertificateUpload({
  brandId,
  productId,
  certifierName,
  hasCertificate,
}: {
  brandId: string;
  productId: string;
  certifierName?: string;
  hasCertificate: boolean;
}) {
  const [state, action] = useActionState(uploadCertificate.bind(null, brandId, productId), idle);
  const errors = state.fieldErrors?.certificate;
  return (
    <section aria-labelledby="certificate-title" className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex gap-3">
        <FileCheck2 className="mt-0.5 size-5 shrink-0 text-moss" aria-hidden />
        <div>
          <h2 id="certificate-title" className="font-sans text-base font-semibold tracking-normal">
            Certificate from {certifierName ?? "the certifier"}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {hasCertificate || state.status === "success"
              ? "On file. STAKA can check it if anyone questions the figures. Upload again to replace it."
              : "Upload the certificate behind these verified figures. Only STAKA and your team can open it."}
            {hasCertificate && (
              <>
                {" "}
                <a href={`/brand/${brandId}/products/${productId}/certificate`} target="_blank" rel="noopener" className="font-medium text-indigo underline underline-offset-4">
                  Open it
                </a>
              </>
            )}
          </p>
        </div>
      </div>
      <FormAlert status={state.status === "success" ? "success" : "idle"} message={state.status === "success" ? state.message : undefined} />
      <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field data-invalid={errors ? true : undefined} className="flex-1">
          <FieldLabel htmlFor="field-certificate">Certificate file</FieldLabel>
          <Input id="field-certificate" name="certificate" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" />
          <FieldDescription>PDF, JPG, PNG or WebP, up to 10 MB.</FieldDescription>
          {errors && <FieldError>{errors.join(" ")}</FieldError>}
        </Field>
        <SubmitButton pendingLabel="Uploading…">Upload</SubmitButton>
      </form>
    </section>
  );
}
