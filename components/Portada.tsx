import Link from "next/link";
import Image from "next/image";
import type { PortadaPanel } from "@/lib/types";

export default function Portada({ data }: { data: PortadaPanel }) {
  const match = data.final;
  if (!match) {
    return (
      <section className="container-page py-6">
        <Link href={data.url} className="block">
          <Image src={data.image} alt={data.alt} width={1920} height={1080} sizes="100vw" className="w-full" />
          <div className="mt-4 text-sm font-bold uppercase">{data.eyebrow}</div>
          <h2 className="h-display text-3xl mt-1">{data.title}</h2>
          <p className="my-3">{data.summary}</p>
          <span className="font-semibold">{data.linkLabel} →</span>
        </Link>
      </section>
    );
  }
  return (
    <section className="championship" aria-labelledby="champion">
      <div className="champ-wrap">
        <div className="champ-visual">
          <Image src={data.image} alt={data.alt} width={1920} height={1080} sizes="(max-width: 800px) 180vw, 100vw" priority />
        </div>
        <div className="champ-panel">
          <div className="champ-meta">Gran final <span>/</span> {match.date}</div>
          <h2 id="champion">{match.champion} <span>Campeones</span></h2>
          <div className="champ-score">
            <span>{match.champion}</span><strong>{match.score[0]} <i>–</i> {match.score[1]}</strong>
            <span>{match.opponent}</span><small>{match.venue}</small>
          </div>
          <div className="champ-links">
            <a className="btn-primary" href={match.video} target="_blank" rel="noopener noreferrer">
              <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" d="M1 1v14l12-7z" /></svg>
              Ver la final
            </a>
            <Link href={data.url}>{data.linkLabel} →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
