// ----------------------------------------------------------------------
// Shared domain types for PMFL data
// Edit /data/*.json to update content. Types here describe that shape.
// ----------------------------------------------------------------------

import type { CloobPlayerStats } from "./cloob";

export interface TeamRecord {
  wins: number;
  losses: number;
  ties: number;
}

export interface TeamStatsBlock {
  pointsFor: number;
  pointsAgainst: number;
  yardsPerGame: number;
  turnoverDiff: number;
}

/**
 * Miembro del cuerpo técnico. El cargo va tal y como lo escribió el club
 * en el roster oficial ("DL/OL Coach", "Coach Ofensivo", "Asistente Head
 * Coach"…): cada uno usa su propia nomenclatura y no se reinterpreta.
 */
export interface Coach {
  name: string;
  role: string;
}

export interface Team {
  id: string;
  name: string;
  abbreviation: string;
  city: string;
  conference?: "Pacific" | "Atlantic";
  founded?: number;
  headCoach?: string;
  offensiveCoordinator?: string;
  /** Cuerpo técnico completo, con el head coach primero. */
  coachingStaff?: Coach[];
  stadium?: string;
  primaryColor?: string;
  secondaryColor?: string;
  logo: string;
  /** Instagram profile URL */
  instagram?: string;
  /** Directivo principal del club */
  directivo?: string;
  /** Gerente general (GM) */
  gm?: string;
  record: TeamRecord;
  stats: TeamStatsBlock;
  description: string;
}

export type Position = "QB" | "RB" | "WR" | "TE" | "OL" | "DL" | "DE" | "LB" | "CB" | "S" | "K" | "P" | "TBD";

export interface PlayerStats {
  passingYards?: number;
  passingTDs?: number;
  interceptions?: number;
  rushingYards?: number;
  rushingTDs?: number;
  receivingYards?: number;
  receivingTDs?: number;
  receptions?: number;
  tackles?: number;
  sacks?: number;
  ints?: number;
  passDeflections?: number;
}

export interface Player {
  id: string;
  teamId: string;
  name: string;
  number: number;
  position: Position;
  height: string;
  weight: number;
  age?: number;
  photo?: string;
  stats: PlayerStats;
}

export type GameStatus = "scheduled" | "live" | "final" | "postponed";

export interface Game {
  id: string;
  week: number;
  date: string; // ISO
  homeTeamId: string;
  awayTeamId: string;
  venue: string;
  homeScore: number | null;
  awayScore: number | null;
  status: GameStatus;
}

export interface MediaItem {
  id: string;
  title: string;
  youtubeId: string;
  thumbnail: string;
  category: string;
  team?: string;
  description?: string;
  /** External article/news link (used instead of the YouTube URL) */
  link?: string;
  /** Local video file path (e.g. /videos/foo.mp4) */
  video?: string;
  /**
   * Solo en playOfTheWeek: true mientras la transmisión está en vivo.
   * Enciende el indicador EN VIVO arriba del todo en el inicio; con
   * false (o sin el campo) el vídeo se sigue viendo, pero sin el aviso.
   */
  enVivo?: boolean;
}

export interface Media {
  playOfTheWeek: MediaItem;
  highlights: MediaItem[];
}

export interface GalleryImage {
  id: string;
  title?: string;
  /** Ruta local (legado). Vacío cuando la imagen vive en Cloudinary. */
  src?: string;
  /** public_id en Cloudinary (p. ej. "pmfl/combine-2026/combine-1"). */
  publicId?: string;
  /** Dimensiones originales (para reservar el espacio y evitar saltos). */
  width?: number;
  height?: number;
  alt: string;
  category: string;
}

export type SponsorCategory = "Patrocinadores" | "Alianzas" | "Team Partners";

export interface Sponsor {
  id: string;
  name: string;
  category: SponsorCategory;
  url: string;
  /** "" when we don't have the logo yet */
  logo: string;
}

export interface StatsLeaders {
  season: string;
  leaders: Record<string, string[]>;
  notes?: string;
}

// Links que se actualizan cada semana (live de YouTube + boletos Ticketpluss).
// Editar /data/weekly.json para cambiarlos.
export interface WeeklyPanel {
  url: string;
  label: string;
  note: string;
  image: string;
  /** false retira la tarjeta de boletos del inicio al acabar la venta. */
  enInicio?: boolean;
}

/**
 * Noticia destacada en el inicio. Apunta a un medio externo: la imagen se
 * sirve desde el propio medio y siempre se muestra la fuente, porque el
 * contenido no es nuestro.
 */
export interface NewsPanel {
  url: string;
  /** Medio que publica ("TVN-2 · TVMax"). */
  source: string;
  /** ISO, para ordenar o comparar. */
  date: string;
  /** Fecha ya escrita para mostrar. */
  dateLabel: string;
  title: string;
  summary: string;
  image: string;
}

/**
 * Resumen editorial de una jornada para el inicio. Los marcadores se
 * escriben a mano: es una nota sobre una jornada concreta y debe seguir
 * diciendo lo mismo aunque la clasificación en vivo avance.
 */
export interface ResultsPanel {
  /** Línea pequeña de contexto: jornada, fecha y sede. */
  eyebrow: string;
  title: string;
  summary: string;
  /** Ruta interna a la que lleva la tarjeta. */
  url: string;
  linkLabel: string;
  partidos: Array<{
    casa: string;
    marcadorCasa: number;
    visita: string;
    marcadorVisita: number;
    /** Foto del partido, opcional: una jornada puede no tenerlas. */
    foto?: string;
    fotoAlt?: string;
  }>;
}

/**
 * Carrera por el MVP en el inicio. Quiénes van y en qué orden es una
 * decisión editorial, así que se escribe a mano; sus cifras y sus MVP de
 * partido salen en vivo de la ficha de Cloob de cada uno.
 */
export interface MvpRacePanel {
  eyebrow: string;
  title: string;
  summary: string;
  url: string;
  linkLabel: string;
  /** En orden: los tres primeros van destacados, el resto en lista. */
  jugadores: Array<{
    /** Id del jugador en Cloob (el de /players/[id]). */
    id: string;
    /** Las cifras que se enseñan de él, por clave de la ficha de Cloob. */
    stats: Array<keyof CloobPlayerStats>;
    /** Foto de acción vertical (4:5) para los destacados. Sin ella, la
     *  del roster de Cloob. */
    foto?: string;
    fotoAlt?: string;
  }>;
}

/**
 * Partido decidido por forfeit. El id es el de Cloob; el resto es solo
 * para saber de cuál se trata al leer el JSON.
 */
export interface Forfeit {
  id: string;
  partido: string;
}

/**
 * Cruce de playoff escrito a mano (data/playoffs.json). Cubre el hueco
 * entre que la liga anuncia los cruces y los carga en Cloob, que mientras
 * tanto los tiene sin rivales ni fecha.
 */
export interface PlayoffGame {
  id: string;
  /** "Semifinal", "Gran Final"… */
  label: string;
  /** ISO con la zona de Panamá; null si aún no hay fecha. */
  date: string | null;
  /** Si falta, la sede de los playoffs (PlayoffsData.sede). */
  venue?: string;
  /** Nombre del equipo (como en /data) o texto del cruce por decidir. */
  home: string;
  away: string;
}

/** data/playoffs.json: la sede de lo que queda y los cruces. */
export interface PlayoffsData {
  /** Sede de todos los partidos de playoffs, también de los que Cloob
   *  tiene sin sede. */
  sede: string;
  partidos: PlayoffGame[];
  /**
   * Con la temporada cerrada: campeón, subcampeón y semifinalistas, en
   * ese orden. La clasificación los pone arriba; vacío o sin el campo, la
   * de la temporada regular tal cual.
   */
  clasificacionFinal?: Array<{ equipo: string; titulo: string }>;
}

/**
 * Portada del inicio: un arte grande con su titular, debajo de la
 * presentación de la liga.
 * Es para momentos puntuales (playoffs, final); sin ella, tras la
 * presentación viene directamente "Lo último".
 */
export interface PortadaPanel {
  /** El diseño dividido solo se usa con arte preparado para recortar a la izquierda. */
  final?: {
    champion: string;
    opponent: string;
    score: [number, number];
    date: string;
    venue: string;
    video: string;
  };
  /** Arte apaisado 16:9 (1920x1080). */
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  summary: string;
  url: string;
  linkLabel: string;
}

export interface WeeklyLinks {
  portada?: PortadaPanel;
  resultados?: ResultsPanel;
  mvp?: MvpRacePanel;
  /** Notas de prensa, la más reciente primero. El inicio enseña la
   *  primera; /media, todas. */
  news?: NewsPanel[];
  /** Alimenta el botón Tickets del menú y la tarjeta de boletos. */
  tickets: WeeklyPanel;
}
