import { notFound } from "next/navigation";
import Link from "next/link";
import { teams, getTeam, getTeamRoster, schedule, teamByName } from "@/lib/data";
import TeamMark from "@/components/TeamMark";
import { clubAccent, clubBase } from "@/lib/identity";
import { withFinalOrder } from "@/lib/final-standings";
import { weekLabel } from "@/lib/match";
import { formatGameDate } from "@/lib/utils";
import TeamRosterTable, { type RosterRow } from "@/components/TeamRosterTable";
import { InstagramIcon } from "@/components/SocialIcons";
import { getClubRosterByName, getMatches, getStandings } from "@/lib/cloob";
import { fromCloob, fromLocal } from "@/lib/match";
import { slugify } from "@/lib/utils";
import { toMeters, toPounds } from "@/lib/measurements";
import type { Player } from "@/lib/types";

// El roster y el calendario vienen de Cloob; se revalidan solos.
export const revalidate = 60;

export function generateStaticParams() {
  return teams.map((t) => ({ slug: t.id }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const team = getTeam(params.slug);

  return {
    title: team ? `${team.name} · PMFL` : "Team · PMFL",
  };
}

/**
 * Roster oficial: manda Cloob (es donde los clubes inscriben). Posición,
 * estatura y peso salen de su formulario de inscripción; si un jugador
 * no los tiene rellenos ahí, se completan desde /data emparejando por
 * nombre. Si Cloob no tiene a nadie inscrito, se muestra el local.
 *
 * Cloob enriquece, pero NUNCA recorta: mientras los clubes terminan de
 * inscribirse, Cloob va muy por detrás del roster oficial de /data (un
 * club puede tener ahí un solo jugador). Quien esté en /data y todavía
 * no aparezca en Cloob se añade igualmente, emparejando por nombre para
 * no duplicar a nadie.
 */
function buildRoster(
  cloob: Awaited<ReturnType<typeof getClubRosterByName>>,
  local: Player[],
): RosterRow[] {
  const localRow = (p: Player): RosterRow => ({
    id: p.id,
    name: p.name,
    number: p.number,
    position: p.position && p.position !== "TBD" ? p.position : "",
    height: toMeters(p.height),
    weight: toPounds(p.weight),
    photo: p.photo,
  });

  if (cloob.length === 0) return local.map(localRow);

  const localByName = new Map(local.map((p) => [slugify(p.name), p]));
  const emparejados = new Set<string>();

  const inscritos = cloob.map((c) => {
    const clave = slugify(c.name);
    const match = localByName.get(clave);
    if (match) emparejados.add(clave);

    return {
      id: c.id,
      name: c.name,
      number: Number(c.number) || match?.number || 0,
      position:
        c.position ||
        (match?.position && match.position !== "TBD" ? match.position : ""),
      // Cloob manda, pero solo si lo que puso el club se entiende: un
      // "?" o un campo a medias no vale más que el dato de /data.
      height: toMeters(c.height) || toMeters(match?.height),
      weight: toPounds(c.weight) || toPounds(match?.weight),
      // La foto oficial de Cloob gana; si no tiene, la local.
      photo: c.avatar ?? match?.photo,
      // Inscrito en Cloob: su ficha existe y la fila enlaza a ella.
      profileId: c.id,
    };
  });

  const pendientes = local
    .filter((p) => !emparejados.has(slugify(p.name)))
    .map(localRow);

  return [...inscritos, ...pendientes];
}

export default async function TeamDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const team = getTeam(params.slug);

  if (!team) notFound();

  const [cloobRoster, cloobMatches, standings] = await Promise.all([
    getClubRosterByName(team.name).catch(() => []),
    getMatches().catch(() => []),
    getStandings().catch(() => []),
  ]);

  // Récord y puntos: manda Cloob, igual que la clasificación del inicio.
  // data/teams.json solo sirve de respaldo; sus cifras están a cero y se
  // quedaban ahí aunque el equipo ya hubiera jugado.
  const fila = standings.find((s) => teamByName(s.name)?.id === team.id);
  const record = fila
    ? `${fila.won}-${fila.lost}`
    : `${team.record.wins}-${team.record.losses}`;
  const puntosFavor = fila ? fila.pf : team.stats.pointsFor;
  const puntosContra = fila ? fila.pc : team.stats.pointsAgainst;

  const roster = buildRoster(cloobRoster, getTeamRoster(team.id));

  // Calendario del equipo: también desde Cloob, con respaldo al estático.
  const key = slugify(team.name);
  const cloobTeamGames = cloobMatches
    .filter((m) => slugify(m.homeTeam) === key || slugify(m.awayTeam) === key)
    .map(fromCloob);

  const localTeamGames = schedule
    .filter(
      (g) => g.homeTeamId === team.id || g.awayTeamId === team.id
    )
    .sort(
      (a, b) =>
        new Date(a.date).getTime() -
        new Date(b.date).getTime()
    )
    .map(fromLocal);

  const teamGames =
    cloobTeamGames.length > 0 ? cloobTeamGames : localTeamGames;


  const title = withFinalOrder(standings).find(row => teamByName(row.name)?.id === team.id)?.titulo;
  const leader = !!fila && fila.pf > 0 && fila.pf === Math.max(...standings.map(s => s.pf));
  const orderedGames = [...teamGames].sort((a,b) => {
    if ((a.state === "final") !== (b.state === "final")) return a.state === "final" ? 1 : -1;
    const diff = (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0);
    return a.state === "final" ? -diff : diff;
  });
  return (
    <>
      <header className="club-banner" style={{backgroundColor: clubBase(team.id)}}>
        <div className="container-page club-head">
          <TeamMark team={team} className="club-mark" />
          <div className="club-title">
            <p>{team.city}{title && "   /   " + title}</p>
            <h1>{team.name}</h1>
            {leader && <div>Líder en puntos de la temporada regular.</div>}
            {team.instagram && (
              <a href={team.instagram} target="_blank" rel="noopener noreferrer" aria-label={"Instagram de " + team.name}>
                <InstagramIcon className="w-4 h-4" /> Instagram
              </a>
            )}
          </div>
          <div className="club-totals" style={{borderColor: clubAccent(team.id)}}>
            <p>Temporada regular</p>
            <dl>
              <div><dt>Récord</dt><dd>{record}</dd></div>
              <div><dt>A favor</dt><dd>{puntosFavor}</dd></div>
              <div><dt>En contra</dt><dd>{puntosContra}</dd></div>
            </dl>
          </div>
        </div>
      </header>
      <div className="container-page">
        <nav className="club-nav" aria-label="Secciones del equipo">
          <Link href="/teams">← Equipos</Link>
          <a href="#plantilla">Plantilla</a><a href="#partidos">Partidos</a><a href="#club">Club</a>
        </nav>
        <div className="club-grid">
          <section id="plantilla">
            <h2 className="h-display">Plantilla</h2>
            <TeamRosterTable roster={roster} />
          </section>
          <div>
            <section id="partidos">
              <div className="flex items-center justify-between gap-2">
                <h2 className="h-display">Partidos</h2>
                <Link className="text-sm font-semibold" href="/schedule">Calendario →</Link>
              </div>
              {!teamGames.length && <p className="mt-5">El calendario estará disponible pronto.</p>}
              {orderedGames.map(g => {
                const isHome = (g.home.team?.id ?? slugify(g.home.name)) === team.id;
                const [side, rival] = isHome ? [g.home, g.away] : [g.away, g.home];
                const final = g.state === "final";
                const played = g.state !== "scheduled" && !g.forfeit && side.score != null && rival.score != null;
                const result = !final || !played ? "" : side.score === rival.score ? "E" : Number(side.score) > Number(rival.score) ? "G" : "P";
                const name = rival.team?.name ?? rival.name;
                return (
                  <article key={g.id} className="club-game">
                    <div><span>{weekLabel(g)} · {isHome ? "Casa" : "Visita"}</span>
                      <b>{rival.team ? <Link href={"/teams/" + rival.team.id}>{name}</Link> : name}</b>
                      <small>{[g.date && formatGameDate(g.date.toISOString()), g.venue].filter(Boolean).join(" · ")}</small>
                    </div>
                    <strong>{g.forfeit ? "Forfeit" : played ? <>{side.score} – {rival.score}</> : final ? "Final" : "Por jugar"}</strong>
                    {result && <span data-result={result} aria-label={result === "G" ? "Ganado" : result === "P" ? "Perdido" : "Empate"}>{result}</span>}
                    {g.state === "live" && <span className="text-xs font-bold">En vivo</span>}
                  </article>
                );
              })}
            </section>
            <section id="club" className="mt-10 text-sm">
              <h2 className="h-display">Club</h2>
              <p className="mt-4">{team.description}</p>
          <h3 className="mt-4 text-xs font-semibold uppercase tracking-widest text-brand-gold-700 dark:text-brand-gold-300">
            Directivos
          </h3>
          <div className="mt-2 space-y-2">
            <Row label="Directivo" value={team.directivo || "Por confirmar"} />
            <Row label="GM" value={team.gm || "Por confirmar"} />
          </div>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-widest text-brand-gold-700 dark:text-brand-gold-300">
            Cuerpo Técnico
          </h3>
          <div className="mt-2 space-y-2">
            {team.coachingStaff && team.coachingStaff.length > 0 ? (
              // Se lista el cuerpo técnico completo con el cargo que puso
              // cada club, en vez de encajarlo en dos casillas fijas.
              team.coachingStaff.map((coach, i) => (
                <Row
                  key={`${coach.name}-${i}`}
                  label={coach.role || "Coach"}
                  value={coach.name}
                />
              ))
            ) : (
              <>
                <Row
                  label="Head Coach"
                  value={team.headCoach || "Por confirmar"}
                />
                <Row
                  label="Offensive Coordinator"
                  value={team.offensiveCoordinator || "Por confirmar"}
                />
              </>
            )}
          </div>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-widest text-brand-gold-700 dark:text-brand-gold-300">
            Club
          </h3>
          <div className="mt-2 space-y-2">
            <Row label="Ciudad" value={team.city} />
          </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div className="flex justify-between gap-4 border-b border-brand-navy/[0.07] dark:border-white/5 pb-2 last:border-0">
      <span className="text-brand-navy/60 dark:text-white/60">{label}</span>

      <span className="text-brand-navy dark:text-white font-medium text-right">
        {value}
      </span>
    </div>
  );
}
