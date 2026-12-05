import type { ReceiptAnalysis } from "./types";

export type ScoreBand = "strong" | "mixed" | "weak";

/** 70+ strong, 40-69 mixed, below 40 weak. Advisory only. */
export function scoreBand(score: number): ScoreBand {
  if (score >= 70) return "strong";
  if (score >= 40) return "mixed";
  return "weak";
}

export const SCORE_LABEL: Record<ScoreBand, string> = {
  strong: "Looks right",
  mixed: "Check closely",
  weak: "Doesn't match",
};

/** What the automatic check found, in plain sentences, in order of weight. */
export function checkLines(analysis: ReceiptAnalysis, brandName: string, productName: string) {
  return [
    { ok: analysis.brandMatch, label: analysis.brandMatch ? `${brandName} appears on the receipt` : `${brandName} isn't on the receipt` },
    {
      ok: analysis.productMatch,
      label: analysis.productMatch
        ? `${productName} (or one of its codes) appears`
        : `${productName} and its codes aren't on the receipt`,
    },
    {
      ok: analysis.dateOk,
      label: analysis.dateOk ? "The purchase date makes sense" : "No usable purchase date (missing, in the future, or over 3 years old)",
    },
  ];
}

export function formatRupees(minor: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(minor / 100);
}
