import { NextResponse } from "next/server";
import {
  createMetricsSession, metricsCookie, metricsLoginConfigured, metricsPath,
  metricsSessionSeconds, validateMetricsLogin,
} from "@/lib/owner-analytics-session";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

function redirectTo(location: string) {
  return new NextResponse(null, { status: 303, headers: { ...headers, Location: location } });
}

export async function POST(request: Request) {
  if (!metricsLoginConfigured()) return new NextResponse(null, { status: 404, headers });
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host || (request.headers.get("sec-fetch-site") && request.headers.get("sec-fetch-site") !== "same-origin")) {
    return new NextResponse(null, { status: 403, headers });
  }
  try {
    if (new URL(origin).host !== host || (process.env.VERCEL === "1" && !origin.startsWith("https://"))) {
      return new NextResponse(null, { status: 403, headers });
    }
  } catch {
    return new NextResponse(null, { status: 403, headers });
  }
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded") ||
    Number(request.headers.get("content-length") || "0") > 2048) {
    return new NextResponse(null, { status: 400, headers });
  }
  const body = await request.text().catch(() => "");
  if (!body || body.length > 2048) return new NextResponse(null, { status: 400, headers });
  const form = new URLSearchParams(body);
  const options = { httpOnly: true, secure: origin.startsWith("https://"), sameSite: "strict" as const, path: metricsPath };

  if (form.get("action") === "logout") {
    const res = redirectTo(metricsPath);
    res.cookies.set(metricsCookie, "", { ...options, maxAge: 0 });
    return res;
  }

  if (!validateMetricsLogin(form.get("username") ?? "", form.get("password") ?? "")) {
    await new Promise((resolve) => setTimeout(resolve, 750));
    return redirectTo(metricsPath + "?error=1");
  }

  const res = redirectTo(metricsPath);
  res.cookies.set(metricsCookie, createMetricsSession(), { ...options, maxAge: metricsSessionSeconds });
  return res;
}
