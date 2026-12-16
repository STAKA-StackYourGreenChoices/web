"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { cellKey, checkVariants, type VariantDraft } from "@/lib/catalog";
import { productsApiPath, productsPagePath, type CatalogTarget } from "@/lib/catalog-target";
import { fieldErrorsFrom, textValues, type FormState } from "@/lib/form-state";
import { requireAdmin, requireSession } from "@/lib/session";
import type { CodeConflict, ImportReport, Product } from "@/lib/types";

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .transform((value) => value || undefined);

const optionalUrl = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .pipe(z.url({ protocol: /^https?$/, message: "Enter a full link starting with https://" }).optional());

const wholeNumber = (label: string, min: number, max?: number) =>
  z.coerce
    .number({ message: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(min, `${label} must be ${min} or more`)
    .refine((value) => max === undefined || value <= max, `${label} must be ${max} or less`);

const CATEGORY = z.enum([
  "TOPS", "BOTTOMS", "DRESSES", "OUTERWEAR", "KNITWEAR", "ACTIVEWEAR",
  "INNERWEAR", "FOOTWEAR", "BAGS", "ACCESSORIES", "OTHER",
]);

const productSchema = z
  .object({
    name: z.string().trim().min(1, "Enter the product name").max(200, "Use 200 characters or fewer"),
    brandId: z.string().optional(),
    category: z.union([CATEGORY, z.literal("")]).optional(),
    styleCode: optionalText(64, "Style code"),
    description: optionalText(2000, "Description"),
    imageUrl: optionalUrl,
    hasSustainability: z.string().optional(),
    carbonScoreGrams: z.string().optional(),
    recyclabilityPercent: z.string().optional(),
    verified: z.string().optional(),
    certifierName: optionalText(200, "Certifier").optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.hasSustainability) return;
    for (const [key, schema] of [
      ["carbonScoreGrams", wholeNumber("Carbon footprint", 0)],
      ["recyclabilityPercent", wholeNumber("Recyclability", 0, 100)],
    ] as const) {
      const value = data[key];
      if (!value?.trim()) {
        ctx.addIssue({ code: "custom", path: [key], message: "Required when figures are included" });
        continue;
      }
      const result = schema.safeParse(value);
      if (!result.success) ctx.addIssue({ code: "custom", path: [key], message: result.error.issues[0].message });
    }
    if (data.verified && !data.certifierName) {
      ctx.addIssue({ code: "custom", path: ["certifierName"], message: "Name who verified the figures" });
    }
  });

export type ProductFormState = FormState & {
  productId?: string;
  /** Per-cell messages for the variants table, keyed `variants.<row>.<field>`. */
  variantErrors?: Record<string, string>;
};

async function authorize(target: CatalogTarget) {
  if (target.kind === "admin") await requireAdmin();
  else await requireSession(); // the API checks brand membership
}

export async function saveProduct(
  target: CatalogTarget,
  productId: string | null,
  _: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await authorize(target);
  const values = textValues(formData);
  const parsed = productSchema.safeParse(values);
  let rows: VariantDraft[] = [];
  try {
    rows = JSON.parse(values.variants ?? "[]") as VariantDraft[];
  } catch {
    rows = [];
  }
  const checked = checkVariants(rows);
  const brandMissing = target.kind === "admin" && !/^[0-9a-f-]{36}$/i.test(values.brandId ?? "");

  if (!parsed.success || Object.keys(checked.errors).length || brandMissing) {
    return {
      status: "error",
      message: "Some details need fixing before this product can be saved.",
      fieldErrors: {
        ...(parsed.success ? {} : fieldErrorsFrom(parsed.error)),
        ...(brandMissing ? { brandId: ["Choose a brand"] } : {}),
      },
      variantErrors: checked.errors,
      values,
    };
  }

  const data = parsed.data;
  const body = {
    name: data.name,
    ...(target.kind === "admin" ? { brandId: data.brandId } : {}),
    category: data.category || undefined,
    // null clears a field on edit; undefined would leave the old value.
    styleCode: data.styleCode ?? (productId ? null : undefined),
    description: data.description ?? (productId ? null : undefined),
    imageUrl: data.imageUrl ?? (productId ? null : undefined),
    variants: checked.variants,
    sustainabilityInfo: data.hasSustainability
      ? {
          carbonScoreGrams: Number(data.carbonScoreGrams),
          recyclabilityPercent: Number(data.recyclabilityPercent),
          verified: Boolean(data.verified),
          certifierName: data.verified ? data.certifierName : undefined,
        }
      : undefined,
  };

  const base = productsApiPath(target);
  try {
    const product = await api<Product>(productId ? `${base}/${productId}` : base, {
      method: productId ? "PATCH" : "POST",
      json: body,
    });
    revalidatePath(productsPagePath(target));
    return {
      status: "success",
      message: productId ? "Changes saved" : "Product added",
      productId: product.id,
      values,
    };
  } catch (error) {
    return { ...productApiError(error), values };
  }
}

/** Puts a 409 or a row-specific 400 on the exact cell of the variants table. */
function productApiError(error: unknown): ProductFormState {
  if (error instanceof ApiError) {
    const conflict = error.body as Partial<CodeConflict> | undefined;
    if (error.status === 409 && conflict?.field?.startsWith("variants.")) {
      return {
        status: "error",
        message: "A code in the sizes table belongs to another product.",
        variantErrors: { [cellKey(conflict.field)]: error.message },
      };
    }
    const row = /^(variants\.\d+\.\w+)/.exec(error.message);
    if (error.status === 400 && row) {
      return {
        status: "error",
        message: "Check the sizes table.",
        variantErrors: { [cellKey(row[1])]: error.message.replace(/^variants\.\d+\.\w+:?\s*/, "") },
      };
    }
    if (error.status === 409 && /style code/i.test(error.message)) {
      return { status: "error", message: error.message, fieldErrors: { styleCode: [error.message] } };
    }
    return { status: "error", message: error.message };
  }
  return { status: "error", message: "Something went wrong on our side. Try again in a moment." };
}

export type ImportResult = { ok: true; report: ImportReport } | { ok: false; message: string };

export async function importProducts(
  target: CatalogTarget,
  formData: FormData,
  dryRun: boolean,
): Promise<ImportResult> {
  await authorize(target);
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Choose a CSV file to import." };
  }
  if (!/\.csv$/i.test(file.name)) {
    return { ok: false, message: `${file.name} isn't a CSV file. Save the sheet as .csv and try again.` };
  }
  if (file.size > 2 * 1024 * 1024) {
    return { ok: false, message: "The file is larger than 2 MB. Split it into smaller files." };
  }

  const form = new FormData();
  form.append("file", file, file.name);
  try {
    const report = await api<ImportReport>(`${productsApiPath(target)}/import?dryRun=${dryRun}`, {
      method: "POST",
      form,
    });
    if (!dryRun) revalidatePath(productsPagePath(target));
    return { ok: true, report };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "The file couldn't be checked. Try again.",
    };
  }
}
