import Link from "next/link";
import Image from "next/image";
import PanamaFlag from "./PanamaFlag";
import { InstagramIcon } from "./SocialIcons";
import LiveBadge from "./LiveBadge";
import type { MediaItem } from "@/lib/types";

// La presentación siempre abre el inicio, también durante la temporada.
export default function Hero({ live }: { live?: MediaItem | null }) {
  return (
    <section className="league-intro" aria-labelledby="liga">
      <div className="container-page intro-grid">
        <div className="intro-meta">
          <span><PanamaFlag className="w-6 h-4 shrink-0" /> Liga deportiva sin fines de lucro desde 2011</span>
          <a href="https://www.instagram.com/pmfl507/" target="_blank" rel="noopener noreferrer" aria-label="PMFL en Instagram">
            <InstagramIcon className="h-4 w-4" /> @pmfl507
          </a>
        </div>
        <Image src="/pmfl-logo.png" alt="Escudo de la PMFL" priority width={971} height={698}
          sizes="(min-width: 1200px) 450px, (min-width: 800px) 37vw, 190px" className="intro-mark" />
        <div className="intro-text">
          <h1 id="liga">Panama Major<br />Football League</h1>
          <p className="intro-motto">La liga más explosiva de Panamá</p>
          <p className="intro-copy">Siete equipos. Un solo objetivo. La PMFL reúne la intensidad, velocidad y espectáculo del fútbol americano en todo Panamá.</p>
          <div className="intro-actions">
            <Link href="/schedule" className="btn-primary">Ver Calendario</Link>
            <Link href="/teams" className="btn-secondary">Ver Equipos</Link>
          </div>
          {live && <div className="mt-5"><LiveBadge live={live} /></div>}
        </div>
      </div>
    </section>
  );
}
