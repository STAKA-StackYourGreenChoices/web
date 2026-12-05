import { expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NotificationPreferences } from "./notification-preferences";
const mocks = vi.hoisted(() => ({ save: vi.fn().mockResolvedValue({ status: "success", message: "Saved" }) }));
vi.mock("@/app/(shopper)/notifications/actions", () => ({ savePreferences: mocks.save }));
it("submits an unchecked email preference without changing the other preferences", async () => {
  render(<NotificationPreferences settings={{ email: true, push: true, brandClaims: false }} />);
  fireEvent.click(screen.getByLabelText("Email notifications"));
  fireEvent.click(screen.getByRole("button", { name: "Save notification preferences" }));
  await waitFor(() => expect(mocks.save).toHaveBeenCalled());
  const data = mocks.save.mock.calls[0][1] as FormData;
  expect(data.has("email")).toBe(false); expect(data.get("push")).toBe("on"); expect(data.has("brandClaims")).toBe(false);
});
