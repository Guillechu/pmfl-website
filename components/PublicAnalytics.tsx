"use client";

import { Analytics } from "@vercel/analytics/next";

export default function PublicAnalytics() {
  return <Analytics mode="production" beforeSend={(event) => {
    const url = new URL(event.url, window.location.origin);
    if (/^\/(admin|adminfoto|api)(\/|$)/i.test(url.pathname)) return null;
    url.search = "";
    url.hash = "";
    return { ...event, url: url.toString() };
  }} />;
}
