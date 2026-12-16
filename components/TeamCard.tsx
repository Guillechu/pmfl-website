import Link from "next/link";
import type { Team } from "@/lib/types";
import TeamMark from "./TeamMark";
import { clubAccent, clubBase } from "@/lib/identity";

/**
 * Récord y puntos traídos EN VIVO de Cloob. Cuando llegan mandan sobre
 * data/teams.json: ese JSON está a cero y nadie lo actualiza a mano, así
 * que dejarlo mandar hacía que todos los equipos salieran "0-0" aunque
 * ya hubieran jugado. Es el mismo criterio que usa la ficha del equipo.
 */
export interface LiveTeamRecord {
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
}

export default function TeamCard({
  team,
  live,
}: {
  team: Team;
  live?: LiveTeamRecord | null;
}) {
  const wins = live?.wins ?? team.record.wins;
  const losses = live?.losses ?? team.record.losses;
  const ties = live?.ties ?? team.record.ties;
  const pointsFor = live?.pointsFor ?? team.stats.pointsFor;
  const pointsAgainst = live?.pointsAgainst ?? team.stats.pointsAgainst;

  return (
    <Link href={"/teams/" + team.id} className="team-tile" style={{borderColor:clubAccent(team.id)}}>
      <div style={{backgroundColor:clubBase(team.id)}}>
        <TeamMark team={team} className="tile-mark" />
        <div><small>{team.city}</small><h2>{team.name}</h2></div>
      </div>
      <dl>
        <div><dt>Récord</dt><dd>{wins}-{losses}{ties ? "-" + ties : ""}</dd></div>
        <div><dt>A favor</dt><dd>{pointsFor}</dd></div>
        <div><dt>En contra</dt><dd>{pointsAgainst}</dd></div>
      </dl>
    </Link>
  );
}
