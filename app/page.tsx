// Home — Server Component. La clasificación y los líderes de anotación se
// traen en vivo desde Cloob.

import { clubAccent } from "@/lib/identity";
import Link from "next/link";
import Hero from "@/components/Hero";
import MatchCard from "@/components/MatchCard";
import SponsorCarousel from "@/components/SponsorCarousel";
import ResultsCard from "@/components/ResultsCard";
import Portada from "@/components/Portada";
import NewsCard from "@/components/NewsCard";
import { CardSection } from "@/components/ui/Card";
import { recentResults, nextGames, media, weekly, teamByName } from "@/lib/data";
import {
  getStandings,
  getTopScorers,
  getPlayerProfile,
  getMatches,
  getUpcomingMatches,
  getRecentResults,
} from "@/lib/cloob";
import { fromCloob, fromLocal, localPlayoffs } from "@/lib/match";
import MvpRace, { type MvpCandidate } from "@/components/MvpRace";
import TeamLogo from "@/components/TeamLogo";
import { getPlayerPhotoMap, photoFor } from "@/lib/player-photos";
import { isFinalStandings, withFinalOrder } from "@/lib/final-standings";
import { getPublicSponsors } from "@/lib/sponsors";

export const revalidate = 60;

export default async function HomePage() {
  // Datos en vivo desde Cloob (con degradación elegante si no hay datos).
  const mvpPicks = weekly.mvp?.jugadores ?? [];
  const [standings, mvpProfiles, cloobUpcoming, cloobResults, photos, cloobAll, scorers] =
    await Promise.all([
      getStandings(),
      Promise.all(mvpPicks.map((j) => getPlayerProfile(j.id).catch(() => null))),
      getUpcomingMatches(3),
      getRecentResults(3),
      getPlayerPhotoMap(),
      getMatches(),
      getTopScorers(3).catch(() => []),
    ]);

  // Patrocinadores en vivo (gestionados desde /admin).
  const sponsors = await getPublicSponsors(60);
  // Con la temporada cerrada, la clasificación final (campeón primero).
  const topStandings = withFinalOrder(standings);

  // Si Cloob no devuelve la ficha de alguno, ese se queda fuera en vez
  // de pintar un hueco; los demás conservan su puesto.
  const mvpCandidates: MvpCandidate[] = mvpPicks.flatMap((j, i) => {
    const profile = mvpProfiles[i];
    return profile
      ? [
          {
            puesto: i + 1,
            profile,
            photo: photoFor(photos, profile.playerId, profile.name),
            foto: j.foto,
            fotoAlt: j.fotoAlt,
            stats: j.stats,
          },
        ]
      : [];
  });

  // Partidos: manda Cloob. Si el torneo aún no tiene partidos cargados,
  // caemos al calendario estático de data/schedule.json.
  // Sin partidos de Cloob por delante, los cruces de playoff anunciados
  // que Cloob aún tiene sin rivales (data/playoffs.json), con fecha y por
  // jugar; y si tampoco hay, el calendario estático.
  const cutoff = Date.now() - 3 * 60 * 60 * 1000;
  const playoffUpcoming = localPlayoffs(cloobAll)
    .filter((g) => g.date !== null && g.date.getTime() >= cutoff)
    .slice(0, 3);
  const upcoming =
    cloobUpcoming.length > 0
      ? cloobUpcoming.map(fromCloob)
      : playoffUpcoming.length > 0
        ? playoffUpcoming
        : nextGames(3).map(fromLocal);
  const recent =
    cloobResults.length > 0
      ? cloobResults.map(fromCloob)
      : recentResults(3).map(fromLocal);


  const featured = weekly.portada?.final;
  const semis = featured && isFinalStandings
    ? recent.filter(g => g.week == null && ![g.home.name, g.away.name].every(name =>
        [featured.champion, featured.opponent].some(n => n.toLowerCase() === name.toLowerCase())))
    : [];
  const games = semis.length === 2 ? semis : recent;
  const hasWeekly = weekly.mvp || weekly.resultados || weekly.tickets.enInicio !== false;

  return (
    <>
      <Hero live={media.playOfTheWeek.enVivo ? media.playOfTheWeek : null} />
      {weekly.portada && <Portada data={weekly.portada} />}

      <div className="container-page home-content">
        {hasWeekly && (
          <CardSection title="Lo último">
            {weekly.mvp && <MvpRace data={weekly.mvp} candidates={mvpCandidates} />}
            {weekly.tickets.enInicio !== false && (
              <a className="mb-5 block" href={weekly.tickets.url} target="_blank" rel="noopener noreferrer">
                <img src={weekly.tickets.image} alt={weekly.tickets.label} className="w-full" />
                <div className="flex flex-wrap justify-between items-center gap-3 py-4">
                  <div><h3 className="h-display text-2xl">{weekly.tickets.label}</h3><p>{weekly.tickets.note}</p></div>
                  <span className="btn-primary">Comprar en Ticketplus →</span>
                </div>
              </a>
            )}
            {weekly.resultados && <ResultsCard data={weekly.resultados} />}
          </CardSection>
        )}

        {upcoming.length > 0 && (
          <CardSection title="Próximos partidos" action={<Link href="/schedule">Calendario →</Link>}>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.map(g => <MatchCard key={g.id} game={g} />)}
            </div>
          </CardSection>
        )}
        <div className="home-sports">
          {games.length > 0 && (
            <CardSection title={semis.length === 2 ? "Semifinales" : "Resultados"} action={<Link href="/schedule">Calendario →</Link>}>
              {games.map(g => {
                if (g.forfeit || g.home.score == null || g.away.score == null) return <MatchCard key={g.id} game={g} />;
                const [a, b] = g.away.score > g.home.score ? [g.away, g.home] : [g.home, g.away];
                return (
                  <Link key={g.id} className="home-game" href="/schedule">
                    <b style={{borderColor: clubAccent(a.team?.id)}}>{a.team?.name ?? a.name}</b>
                    <strong>{a.score}</strong><span>–</span><strong>{b.score}</strong>
                    <span>{b.team?.name ?? b.name}</span>
                  </Link>
                );
              })}
            </CardSection>
          )}
          {scorers.length > 0 && (
            <CardSection title="Líderes de anotación" action={<Link href="/stats">Estadísticas →</Link>}>
              {scorers.map((p,i) => (
                <Link href={"/players/" + p.playerId} key={p.playerId} className="leader-row">
                  <span>{i+1}</span><b>{p.playerName}</b><span>{p.clubName}</span>
                  <strong>{p.totalPoints}</strong><small>PTS</small>
                </Link>
              ))}
            </CardSection>
          )}
        </div>

        {topStandings.length > 0 && (
          <CardSection title={isFinalStandings ? "Clasificación final" : "Clasificación"}
            action={<Link href="/stats">Ver estadísticas →</Link>}>
            <div className="table-scroll">
              <table className="home-table">
                <thead><tr><th>#</th><th>Equipo</th><th>Récord</th><th title="Puntos a favor">PF</th><th title="Puntos en contra">PC</th><th>DIF</th></tr></thead>
                <tbody>
                  {topStandings.map(t => {
                    const local = teamByName(t.name);
                    const label = <><TeamLogo name={t.name} team={local} className="h-8 w-8" />{local?.name ?? t.name}</>;
                    return <tr key={t.name}>
                      <td>{t.position}</td>
                      <th scope="row">
                        <div className="home-club">
                          {local ? <Link href={"/teams/" + local.id}>{label}</Link> : label}
                          {t.titulo && <small>{t.titulo}</small>}
                        </div>
                      </th>
                      <td>{t.won}-{t.lost}{t.drawn ? "-" + t.drawn : ""}</td>
                      <td>{t.pf}</td><td>{t.pc}</td><td>{t.pf > t.pc ? "+" : ""}{t.pf - t.pc}</td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
          </CardSection>
        )}

        {weekly.news && weekly.news.length > 0 && (
          <CardSection title="Prensa" action={<Link href="/media">Ver noticias →</Link>}>
            <NewsCard news={weekly.news[0]} />
          </CardSection>
        )}

        {sponsors.length > 0 && (
          <CardSection title="Patrocinadores" action={<Link href="/sponsors">Ver todos ({sponsors.length}) →</Link>}>
            <SponsorCarousel sponsors={sponsors} />
          </CardSection>
        )}
      </div>
    </>
  );
}
