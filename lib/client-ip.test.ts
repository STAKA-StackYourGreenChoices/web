import { afterEach, expect, it, vi } from "vitest";
import { forwardedClientIp } from "./client-ip";
afterEach(() => vi.unstubAllEnvs());
it("ignores visitor-supplied forwarding unless a trusted ingress is configured", () => {
  vi.stubEnv("CLIENT_IP_HEADER", "");
  expect(forwardedClientIp(new Headers({ "x-forwarded-for": "192.0.2.1" }))).toBeUndefined();
});
it("accepts a single validated IP and rejects forwarded chains", () => {
  vi.stubEnv("CLIENT_IP_HEADER", "x-real-ip");
  expect(forwardedClientIp(new Headers({ "x-real-ip": "2001:db8::1" }))).toBe("2001:db8::1");
  expect(forwardedClientIp(new Headers({ "x-real-ip": "192.0.2.1, 192.0.2.2" }))).toBeUndefined();
});
