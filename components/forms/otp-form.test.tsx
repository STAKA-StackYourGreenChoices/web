import { beforeEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { OtpForm } from "./otp-form";
const mocks = vi.hoisted(() => ({ requestCode: vi.fn(), verifyCode: vi.fn() }));
vi.mock("@/app/(auth)/otp-actions", () => mocks);
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
beforeEach(() => { vi.clearAllMocks(); mocks.requestCode.mockResolvedValue({ status: "success", challengeId: "code", phone: "+919876543210", resendAt: Date.now() + 30000 }); });
it("supports pasting all digits and prevents immediate resend", async () => {
  render(<OtpForm />);
  fireEvent.change(screen.getByLabelText("Phone number"), { target: { value: "+919876543210" } });
  fireEvent.click(screen.getByRole("button", { name: "Send code" }));
  const first = await screen.findByLabelText("Code digit 1");
  fireEvent.paste(first, { clipboardData: { getData: () => "123456" } });
  for (let index = 1; index <= 6; index++) expect(screen.getByLabelText(`Code digit ${index}`)).toHaveValue(String(index));
  expect(screen.getByRole("button", { name: /Resend in/ })).toBeDisabled();
  mocks.verifyCode.mockResolvedValue({ status: "success", nameRequired: true, message: "What name should we put on your tags?" });
  fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
  await waitFor(() => expect(screen.getByLabelText("Your name")).toBeVisible());
});
