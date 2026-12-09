import { z } from "zod";
export const phoneSchema = z.string().trim().regex(/^\+[1-9]\d{7,14}$/, "Enter a phone number with country code, for example +919876543210.");
export const codeSchema = z.object({ challengeId: z.uuid(), code: z.string().regex(/^\d{6}$/, "Enter all six digits.") });
export interface OtpState {
  status: "idle" | "error" | "success"; message?: string;
  challengeId?: string; phone?: string; resendAt?: number; expiresAt?: number;
  nameRequired?: boolean;
}
