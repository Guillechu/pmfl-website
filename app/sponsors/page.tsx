import { getPublicSponsors } from "@/lib/sponsors";
import SponsorCarousel from "@/components/SponsorCarousel";
import type { Sponsor, SponsorCategory } from "@/lib/types";

// Order + copy for the three groups shown inside "Patrocinadores".
const GROUPS: { key: SponsorCategory; blurb: string }[] = [
  {
    key: "Patrocinadores",
    blurb: "Marcas que impulsan y hacen posible la liga.",
  },
  {
    key: "Alianzas",
    blurb: "Aliados estratégicos que crecen junto a la PMFL.",
  },
  {
    key: "Team Partners",
    blurb: "Colaboradores que apoyan a nuestros equipos.",
  },
];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function SponsorCard({ s }: { s: Sponsor }) {
  const content = (
    <>
      <div className="partner-logo">
        {s.logo ? <img src={s.logo} alt={s.name} /> : <span>{initials(s.name)}</span>}
      </div>
      <h3>{s.name}</h3>
    </>
  );

  if (s.url && s.url !== "#") {
    return (
      <a href={s.url} target="_blank" rel="noopener noreferrer" className="partner-tile">
        {content}
      </a>
    );
  }
  return <div className="partner-tile">{content}</div>;
}

export const metadata = { title: "Patrocinadores PMFL 2026 · PMFL" };
export const revalidate = 60;

export default async function SponsorsPage() {
  const sponsors = await getPublicSponsors(60);
  const groups = GROUPS.map(group => ({
    ...group,
    id: group.key.toLowerCase().replace(/ /g, "-"),
    items: sponsors.filter(s => s.category === group.key),
  })).filter(group => group.items.length > 0);

  return (
    <div className="container-page public-page sponsors-page">
      <header>
        <p className="text-xs uppercase tracking-widest">Aliados oficiales</p>
        <h1 className="h-display text-4xl">Patrocinadores PMFL 2026</h1>
        <p>
          Marcas que impulsan el crecimiento del fútbol americano en Panamá y
          apoyan la evolución de la liga más explosiva del país.
        </p>
      </header>

      <SponsorCarousel sponsors={sponsors} />
      <nav aria-label="Categorías de patrocinio" className="partner-jumps">
        {groups.map(group => (
          <a key={group.key} href={"#" + group.id}>{group.key} <span>{group.items.length}</span></a>
        ))}
      </nav>

      {groups.map(group => (
        <section key={group.key} id={group.id} className="partner-group">
          <div className="partner-heading">
            <div>
              <h2 className="h-display">{group.key}</h2>
              <p>{group.blurb}</p>
            </div>
            <span>{group.items.length} {group.items.length === 1 ? "aliado" : "aliados"}</span>
          </div>
          <div className={group.key === "Patrocinadores" ? "partner-grid primary-grid" : "partner-grid"}>
            {group.items.map(s => <SponsorCard key={s.id} s={s} />)}
          </div>
        </section>
      ))}

      <section className="partner-invite">
        <div>
          <p className="text-xs uppercase tracking-widest">Únete a la liga</p>
          <h2 className="h-display">Impulsa tu marca con la PMFL</h2>
          <p>
            Conecta con fanáticos apasionados, atletas, equipos y comunidades
            deportivas en todo Panamá. Sé parte del crecimiento del fútbol
            americano nacional.
          </p>
        </div>
        <a href="/contact" className="btn-primary">Contactar alianzas</a>
      </section>
    </div>
  );
}
