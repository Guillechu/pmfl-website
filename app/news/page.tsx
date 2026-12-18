import Image from "next/image";
import Link from "next/link";
import NewsCard from "@/components/NewsCard";
import NewsFeature from "@/components/NewsFeature";
import styles from "@/components/NewsFeature.module.css";
import { weekly } from "@/lib/data";

export const metadata = {
  title: "Noticias · PMFL",
  description: "Videos, cobertura de prensa y archivo de la Panama Major Football League.",
};

export default function NewsPage() {
  const cover = weekly.portada;
  const final = cover?.final;

  return (
    <div className="container-page public-page">
      <header className="mb-8">
        <p className="text-xs uppercase tracking-widest text-brand-gold-700 dark:text-brand-gold-300">PMFL</p>
        <h1 className="h-display text-4xl md:text-5xl">Noticias</h1>
        <p className="mt-2" style={{ color: "var(--copy)" }}>
          Videos, cobertura de prensa y momentos que quedaron en la historia de la liga.
        </p>
      </header>

      <NewsFeature />

      {cover && final && (
        <section id="archivo" aria-labelledby="archive-title" className="league-section mt-10">
          <h2 id="archive-title" className="h-display mb-4 text-2xl md:text-3xl">Archivo de la liga</h2>
          <article className={styles.archive}>
            <Image className={styles.archiveImage} src={cover.image} alt={cover.alt} width={252} height={168} />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--medal)" }}>
                {cover.eyebrow} · {final.date}
              </p>
              <h3 className="h-display mt-1 text-xl">{cover.title}</h3>
              <p className="mt-1 text-sm" style={{ color: "var(--copy)" }}>{cover.summary}</p>
              <div className={styles.archiveLinks}>
                <a href={final.video} target="_blank" rel="noopener noreferrer">Ver la final ↗</a>
                <Link href={cover.url}>Ver equipo →</Link>
              </div>
            </div>
          </article>
        </section>
      )}

      {!!weekly.news?.length && (
        <section aria-labelledby="press-title" className="league-section mt-10">
          <h2 id="press-title" className="h-display mb-4 text-2xl md:text-3xl">En la prensa</h2>
          <div className="space-y-5">
            {weekly.news.map((news) => <NewsCard key={news.url} news={news} />)}
          </div>
        </section>
      )}
    </div>
  );
}
