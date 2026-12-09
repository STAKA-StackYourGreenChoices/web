import { ApiError } from "./api";
import type { FormState } from "./form-state";

export function actionError(error: unknown): FormState {
  return { status: "error", message: error instanceof ApiError
    ? error.status === 429
      ? `Too many attempts. Try again in ${Math.max(1, Math.ceil((error.retryAfter ?? 60) / 60))} minute(s).`
      : error.message
    : "We couldn't save this change. Please try again." };
}
