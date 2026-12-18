import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPmflTraffic, type Period } from "@/lib/pmfl-analytics";
import { hasMetricsSession, metricsCookie, metricsLoginConfigured } from "@/lib/owner-analytics-session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Panel privado · PMFL",
  robots: { index: false, follow: false },
};
const authEndpoint = "/api/admin/analytics/session";
const number = new Intl.NumberFormat("es-PA");
const date = new Intl.DateTimeFormat("es-PA", { month: "short", day: "numeric", timeZone: "UTC" });

export default async function OwnerAnalyticsPage({ searchParams }: {
  searchParams?: { periodo?: string; error?: string };
}) {
  if (!metricsLoginConfigured()) notFound();

  if (!hasMetricsSession(cookies().get(metricsCookie)?.value)) {
    return (
      <div className="container-page py-12">
        <section className="mx-auto max-w-md border p-7 md:p-9" style={{ borderColor: "var(--rule)", background: "var(--field)" }}>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--medal)" }}>Acceso privado · PMFL</p>
          <h1 className="h-display mt-2 text-3xl">Panel de Analytics</h1>
          <p className="mt-3 text-sm" style={{ color: "var(--copy)" }}>Inicia sesión con tus credenciales del panel.</p>
          {searchParams?.error === "1" && <p role="alert" className="mt-4 font-semibold" style={{ color: "var(--signal)" }}>Usuario o contraseña incorrectos.</p>}
          <form action={authEndpoint} method="post" className="mt-6 grid gap-4">
            <label className="grid gap-1 text-sm font-semibold">Usuario
              <input name="username" className="w-full border p-2.5" style={{ borderColor: "var(--rule)", background: "var(--paper)" }} autoComplete="username" required maxLength={160} />
            </label>
            <label className="grid gap-1 text-sm font-semibold">Contraseña
              <input type="password" name="password" className="w-full border p-2.5" style={{ borderColor: "var(--rule)", background: "var(--paper)" }} autoComplete="current-password" required maxLength={200} />
            </label>
            <button className="btn-primary mt-2 justify-center" type="submit">Entrar</button>
          </form>
        </section>
      </div>
    );
  }

  const days: Period = searchParams?.periodo === "30" ? 30 : 7;
  const result = await getPmflTraffic(days);
  const max = result.status === "ok" ? Math.max(1, ...result.trend.map((day) => day.pageviews)) : 1;

  return (
    <div className="container-page py-12">
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--medal)" }}>Panel privado · PMFL</p>
          <h1 className="h-display mt-2 text-4xl md:text-5xl">Tráfico del sitio</h1>
          <p className="mt-2" style={{ color: "var(--copy)" }}>Visitas a la web pública. No identifica a personas.</p>
        </div>
        <form action={authEndpoint} method="post">
          <button name="action" value="logout" className="border px-4 py-2 text-sm font-semibold" style={{ borderColor: "var(--rule)" }}>Cerrar sesión</button>
        </form>
      </header>

      <nav aria-label="Período" className="my-7 flex flex-wrap gap-2">
        {([7, 30] as const).map((period) => (
          <Link key={period} href={`/admin/analytics?periodo=${period}`} prefetch={false}
            aria-current={period === days ? "page" : undefined}
            className={period === days ? "btn-primary inline-flex" : "inline-flex items-center border px-4 py-2 text-sm font-semibold"}
            style={period === days ? undefined : { borderColor: "var(--rule)" }}>
            Últimos {period} días
          </Link>
        ))}
      </nav>

      {result.status !== "ok" ? (
        <section className="league-section">
          <h2 className="h-display text-2xl">Datos no disponibles</h2>
          <p className="mt-2" style={{ color: "var(--copy)" }}>
            {result.status === "unconfigured" ? "Falta conectar el acceso de lectura a Vercel Analytics." : "Vercel Analytics no devolvió datos. Revisa el panel de Vercel o inténtalo de nuevo."}
          </p>
          <a className="mt-4 inline-block font-semibold underline" href="https://vercel.com/guillechupears05-2905s-projects/pmfl-website/analytics"
            target="_blank" rel="noopener noreferrer">Abrir Vercel Analytics ↗</a>
        </section>
      ) : (
        <>
          <dl className="grid gap-4 sm:grid-cols-2">
            {[["Páginas vistas", result.total.pageviews], ["Visitantes únicos (estimado)", result.total.visitors]].map(([label, value]) => (
              <div key={label} className="border p-5 md:p-7" style={{ background: "var(--field)", borderColor: "var(--rule)" }}>
                <dt className="text-sm font-semibold" style={{ color: "var(--copy)" }}>{label}</dt>
                <dd className="h-display mt-2 text-4xl">{number.format(Number(value))}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <section className="league-section">
              <h2 className="h-display mb-4 text-2xl">Páginas vistas por día</h2>
              {result.trend.length ? (
                <ul className="grid gap-2.5">
                  {result.trend.map((day) => (
                    <li key={day.key} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-3 text-sm">
                      <time dateTime={day.key}>{date.format(new Date(day.key))}</time>
                      <span aria-hidden="true" className="h-2" style={{ background: "var(--tint)" }}>
                        <span className="block h-full" style={{ width: `${day.pageviews / max * 100}%`, background: "var(--signal)" }} />
                      </span>
                      <span className="text-right tabular-nums">{number.format(day.pageviews)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p style={{ color: "var(--copy)" }}>Aún no hay registros para este período.</p>}
            </section>
            <section className="league-section">
              <h2 className="h-display mb-4 text-2xl">Páginas más vistas</h2>
              {result.pages.length ? (
                <table className="home-table w-full">
                  <thead><tr><th scope="col">Página</th><th scope="col">Vistas</th><th scope="col">Visitantes</th></tr></thead>
                  <tbody>
                    {result.pages.map((row) => (
                      <tr key={row.key}>
                        <th scope="row" className="break-all">{row.key === "/" ? "Inicio /" : row.key === "Others" ? "Otras páginas" : row.key}</th>
                        <td className="tabular-nums">{number.format(row.pageviews)}</td>
                        <td className="tabular-nums">{number.format(row.visitors)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <p style={{ color: "var(--copy)" }}>Aún no hay registros para este período.</p>}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
