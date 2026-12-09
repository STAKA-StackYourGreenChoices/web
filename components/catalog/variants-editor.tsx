"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emptyVariant, type VariantDraft } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const COLUMNS: { key: keyof Omit<VariantDraft, "id">; label: string; hint: string; numeric?: boolean }[] = [
  { key: "gtin", label: "Barcode", hint: "8–14 digits", numeric: true },
  { key: "sku", label: "SKU", hint: "Your code" },
  { key: "size", label: "Size", hint: "e.g. M" },
  { key: "colour", label: "Colour", hint: "e.g. Indigo" },
  { key: "aliases", label: "Other shop codes", hint: "Comma separated" },
];

/**
 * Every size/colour of a product. The first row is the primary variant, whose
 * barcode shows on the product. Errors arrive keyed `variants.<row>.<field>`.
 */
export function VariantsEditor({
  rows,
  onChange,
  errors,
}: {
  rows: VariantDraft[];
  onChange: (rows: VariantDraft[]) => void;
  errors: Record<string, string>;
}) {
  const update = (index: number, key: keyof VariantDraft, value: string) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name="variants" value={JSON.stringify(rows)} />
      {errors.variants && <p className="text-sm text-destructive">{errors.variants}</p>}

      <ol className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <li key={row.id ?? `new-${index}`} className="rounded-lg border bg-card p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium">
                {index === 0 ? "Main size or colour" : `Size or colour ${index + 1}`}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={rows.length === 1}
                onClick={() => onChange(rows.filter((_, i) => i !== index))}
                aria-label={`Remove size or colour ${index + 1}`}
              >
                <Trash2 aria-hidden />
                Remove
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {COLUMNS.map((column) => {
                const id = `variant-${index}-${column.key}`;
                const error = errors[`variants.${index}.${column.key}`];
                return (
                  <div key={column.key} className={cn("flex flex-col gap-1", column.key === "aliases" && "sm:col-span-2 lg:col-span-1")}>
                    <label htmlFor={id} className="text-xs font-medium text-ink-muted">
                      {column.label}
                    </label>
                    <Input
                      id={id}
                      value={row[column.key]}
                      inputMode={column.numeric ? "numeric" : undefined}
                      maxLength={column.key === "aliases" ? 400 : 64}
                      placeholder={column.hint}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? `${id}-error` : undefined}
                      className={cn(column.numeric && "tabular")}
                      onChange={(event) =>
                        update(
                          index,
                          column.key,
                          column.numeric ? event.target.value.replace(/\D/g, "") : event.target.value,
                        )
                      }
                    />
                    {error && (
                      <p id={`${id}-error`} className="text-xs text-destructive">
                        {error}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>

      <Button type="button" variant="outline" className="self-start" onClick={() => onChange([...rows, emptyVariant()])}>
        <Plus aria-hidden />
        Add size or colour
      </Button>
    </div>
  );
}
