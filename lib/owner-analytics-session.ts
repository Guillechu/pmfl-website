import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const metricsCookie = "pmfl_owner_metrics";
export const metricsPath = "/admin/analytics";
export const metricsSessionSeconds = 4 * 60 * 60;

function credentials() {
  const username = process.env.PMFL_ANALYTICS_OWNER ?? "";
  const password = process.env.PMFL_ANALYTICS_PASSWORD ?? "";
  return username && password.length >= 24 ? { username, password } : null;
}

export function metricsLoginConfigured() {
  return credentials() !== null;
}

const digest = (value: string) => createHash("sha256").update(value).digest();
const equals = (left: string, right: string) => timingSafeEqual(digest(left), digest(right));

export function validateMetricsLogin(username: string, password: string) {
  const owner = credentials();
  if (!owner || username.length > 160 || password.length > 200) return false;
  const usernameOK = equals(username, owner.username);
  const passwordOK = equals(password, owner.password);
  return usernameOK && passwordOK;
}

function signature(expiry: string, owner: NonNullable<ReturnType<typeof credentials>>) {
  return createHmac("sha256", owner.password)
    .update(`pmfl-owner-analytics:v1:${owner.username}:${expiry}`)
    .digest("base64url");
}

export function createMetricsSession() {
  const owner = credentials();
  if (!owner) throw new Error("Owner access unavailable");
  const expiry = String(Math.floor(Date.now() / 1000) + metricsSessionSeconds);
  return `${expiry}.${signature(expiry, owner)}`;
}

export function hasMetricsSession(value: string | undefined) {
  const owner = credentials();
  if (!owner || !value || !/^\d{1,12}\.[A-Za-z0-9_-]{43}$/.test(value)) return false;
  const [expiry, sig] = value.split(".");
  const remaining = Number(expiry) - Math.floor(Date.now() / 1000);
  return remaining > 0 && remaining <= metricsSessionSeconds && equals(sig, signature(expiry, owner));
}
