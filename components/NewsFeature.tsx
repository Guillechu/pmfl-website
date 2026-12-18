import Link from "next/link";
import styles from "./NewsFeature.module.css";

const instagram = "https://www.instagram.com/p/DgYsjTXoxz4/";

export default function NewsFeature({ showArchiveLink = false }: { showArchiveLink?: boolean }) {
  const Title = showArchiveLink ? "h3" : "h2";

  return (
    <article className={styles.feature} id="clinica-tim-jones">
      <div className={styles.copy}>
        <p className={styles.kicker}>Video destacado <span aria-hidden="true">/</span> Archivo PMFL</p>
        <Title className={styles.headline}>Tim Jones y la clínica de línea en Panamá</Title>
        <p className={styles.summary}>
          En esta invitación, Tim Jones presenta la clínica de técnica para línea ofensiva y defensiva.
        </p>
        <div className={styles.actions}>
          <a href={instagram} target="_blank" rel="noopener noreferrer">Ver en Instagram ↗</a>
          {showArchiveLink && <Link href="/news#archivo">Explorar el archivo →</Link>}
        </div>
      </div>
      <div className={styles.screen}>
        <video
          aria-label="Tim Jones presenta la clínica de línea en Panamá"
          className={styles.player}
          controls
          playsInline
          preload="none"
          width={658}
          height={1120}
          poster="/media/tim-jones-pmfl.webp"
        >
          <source src="/videos/tim-jones-pmfl.mp4" type="video/mp4" />
          Tu navegador no puede reproducir el clip. <a href={instagram}>Ver en Instagram</a>.
        </video>
      </div>
    </article>
  );
}
