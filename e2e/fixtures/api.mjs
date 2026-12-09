// Isolated contract fixture. Never used by the deployed app or real API.
import http from "node:http";
import { randomUUID } from "node:crypto";
const userId = "10000000-0000-4000-8000-000000000001";
const adminId = "10000000-0000-4000-8000-000000000002";
const brandId = "20000000-0000-4000-8000-000000000001";
const noticeId = "30000000-0000-4000-8000-000000000001";
let users, brand, notifications, preferences, challenges, adjustments, rules, events;
function reset() {
  users = new Map([userId, adminId].map((id, index) => [id, { id, name: index ? "Admin" : "Maya", email: index ? "admin@example.test" : "maya@example.test", role: index ? "ADMIN" : "USER", phone: "+919876543210", phoneVerified: true, emailVerified: true, hasPassword: true }]));
  brand = { id: brandId, name: "Test Threads", status: "ACTIVE", role: "OWNER", description: "Test brand", contactName: "Maya", contactEmail: "maya@example.test", contactPhone: null, websiteUrl: null, reviewReason: null, createdAt: new Date().toISOString() };
  notifications = [{ id: noticeId, kind: "TEST", title: "Your piece is verified", body: "Your ownership claim was approved.", readAt: null, createdAt: new Date().toISOString() }];
  preferences = { email: true, push: true, brandClaims: true };
  challenges = new Map(); adjustments = new Map(); events = [];
  rules = [{ key: "PIECE_VERIFIED", points: 10, dailyCap: 100, enabled: true }];
}
reset();
function tokens(user) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  return { accessToken: `${encode({ alg: "HS256" })}.${encode({ sub: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + 3600 })}.fixture`, refreshToken: "fixture-refresh", user };
}
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:7171");
  const path = url.pathname; const method = req.method;
  const send = (value, status = 200) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(value)); };
  let raw = ""; for await (const chunk of req) raw += chunk;
  let body = {}; try { body = JSON.parse(raw || "{}"); } catch { /* Multipart fixture below. */ }
  if (path === "/__reset") { reset(); return send({ ok: true }); }
  if (path === "/__state") return send({ preferences, adjustments: [...adjustments.values()], events, brand });
  if (path === "/__brand") { Object.assign(brand, body); return send(brand); }
  if (path === "/health") return send({ status: "ok" });
  if (path === "/auth/otp/request") { const id = randomUUID(); challenges.set(id, body.phone); return send({ challengeId: id, expiresInSeconds: 300, resendInSeconds: 30 }); }
  if (path === "/auth/otp/verify") {
    if (body.code !== "123456") return send({ message: "Incorrect or expired code. Try again." }, 401);
    if (!challenges.has(body.challengeId)) return send({ message: "Expired code" }, 401);
    if (!body.name) return send({ result: "NAME_REQUIRED" });
    const user = users.get(userId); Object.assign(user, { name: body.name, email: null, emailVerified: false, hasPassword: false, phone: challenges.get(body.challengeId) });
    challenges.delete(body.challengeId); return send({ result: "SIGNED_IN", ...tokens(user) });
  }
  if (path === "/auth/login") return send(tokens(users.get(body.email === "admin@example.test" ? adminId : userId)));
  let id;
  try { id = JSON.parse(Buffer.from(req.headers.authorization?.split(".")[1] ?? "", "base64url").toString()).sub; } catch { /* unauthenticated */ }
  const user = users.get(id);
  if (path === "/public/events") { events.push(body); return send({ accepted: true }); }
  if (path.startsWith("/public/")) return send({ message: "Not found" }, 404);
  if (!user) return send({ message: "Unauthorized" }, 401);
  if (path === "/auth/me") return send({ ...user, brands: user.id === userId ? [brand] : [] });
  if (path === "/digital-cards/mine") return send([]);
  if (path === "/me/export") return send({ schemaVersion: 1, profile: user, cards: [], points: [] });
  if (path === "/me" && method === "DELETE") {
    if (!(body.password === "Password123!" || body.code === "123456")) return send({ message: "Confirmation failed" }, 401);
    users.delete(id); return send({ success: true });
  }
  if (path === "/me/phone" && method === "POST") { const challengeId = randomUUID(); challenges.set(challengeId, body.phone); return send({ challengeId, expiresInSeconds: 300, resendInSeconds: 30 }); }
  if (path === "/me/phone/verify") { if (body.code !== "123456") return send({ message: "Wrong code" }, 401); Object.assign(user, { phone: challenges.get(body.challengeId), phoneVerified: true }); return send(user); }
  if (path === "/me/phone" && method === "DELETE") { user.phone = null; user.phoneVerified = false; return send({ success: true }); }
  if (path === "/me/email") { user.email = body.email; user.emailVerified = false; return send({ success: true }); }
  if (path === "/me/notifications") return send(notifications);
  if (path === "/me/notifications/read-all" || /^\/me\/notifications\/[^/]+\/read$/.test(path)) { notifications.forEach(item => item.readAt = new Date().toISOString()); return send({ success: true }); }
  if (path === "/me/notification-settings") { if (method === "PATCH") Object.assign(preferences, body); return send(preferences); }
  if (path === "/me/points") return send({ balance: 10, entries: [{ id: noticeId, amount: 10, remaining: 10, ruleKey: "PIECE_VERIFIED", reason: null, expiresAt: "2027-12-01T00:00:00Z", reversedAt: null, createdAt: "2026-12-01T00:00:00Z" }] });
  if (path === "/me/impact") return send({ cards: 0, verified: 0, shares: 0, views: 0 });
  if (path === "/me/activity") return send([]);
  if (path === "/events") { events.push(body); return send({ accepted: true }); }
  if (path.endsWith("/analytics/top-products")) return send([{ productId: brandId, name: "Test tee", events: 5 }]);
  if (path.endsWith("/analytics/funnel")) return send([{ type: "VIEW", _count: { _all: 5 } }]);
  if (path.endsWith("/analytics/channels")) return send([{ channel: "direct", _count: { _all: 5 } }]);
  if (path === "/users") return send([...users.values()].filter(user => user.name.toLowerCase().includes((url.searchParams.get("search") ?? "").toLowerCase())));
  if (path.startsWith("/users/") && method === "PATCH") { Object.assign(user, body); return send(user); }
  if (path === "/brands") return send([brand]);
  if (path === "/me/brand-applications") return send([brand]);
  if (path === "/brand-applications" && method === "POST") { brand.status = "PENDING"; return send({ id: brandId, status: "PENDING" }, 201); }
  if (path.startsWith("/brand-applications/") && method === "PATCH") { brand.status = "PENDING"; return send({ success: true }); }
  if (path === "/brand-invites/accept") return send({ success: true });
  if (path === `/brand/${brandId}`) { if (method === "PATCH") Object.assign(brand, body); return send(brand); }
  if (path === `/brand/${brandId}/members`) return send([{ id: noticeId, userId, role: "OWNER", user: { name: "Maya" }, createdAt: new Date().toISOString() }]);
  if (path.endsWith("/invites")) return send({ token: "a".repeat(64), expiresAt: "2027-01-01" });
  if (path.includes("/members/") && method === "DELETE") return send({ message: "The last owner cannot be removed" }, 409);
  if (path.startsWith("/admin/") && user.role !== "ADMIN") return send({ message: "Forbidden" }, 403);
  if (path === "/admin/brand-applications") return send([brand]);
  if (path.startsWith("/admin/brand-applications/")) return send(brand);
  if (path.endsWith("/review")) { brand.status = { approve: "ACTIVE", reject: "REJECTED", suspend: "SUSPENDED", reinstate: "ACTIVE" }[body.action]; brand.reviewReason = body.reason; return send({ success: true }); }
  if (path === "/admin/reward-rules") return send(rules);
  if (path.startsWith("/admin/reward-rules/")) { Object.assign(rules[0], body); return send(rules[0]); }
  if (/^\/admin\/users\/[^/]+\/points$/.test(path)) { if (!adjustments.has(body.requestId)) adjustments.set(body.requestId, body); return send(body, 201); }
  if (path === "/auth/logout" || path === "/auth/change-password" || path === "/me/password" || path === "/auth/resend-verification") return send({ success: true });
  return send({ message: `Fixture route missing: ${method} ${path}` }, 404);
}).listen(7171, "127.0.0.1", () => console.log("Contract fixture ready on 7171"));
