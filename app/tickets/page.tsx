import Image from "next/image";
import Link from "next/link";
import { weekly } from "@/lib/data";

export const metadata = {
  title: "Tickets · PMFL",
  description: "Información oficial sobre boletos para los partidos de la PMFL.",
};

export default function TicketsPage() {
  const tickets = weekly.tickets;
  const onSale = tickets.enInicio === true;

  return (
    <div className="container-page public-page">
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-gold-700 dark:text-brand-gold-300">Día de partido</p>
        <h1 className="h-display text-4xl md:text-5xl">Tickets</h1>
        <p className="mt-2 max-w-2xl" style={{ color: "var(--copy)" }}>Boletos oficiales para los partidos de la PMFL.</p>
      </header>
      <section className="league-section grid max-w-4xl gap-6 md:grid-cols-2" aria-labelledby="ticket-status">
        {onSale ? (
          <>
            <Image src={tickets.image} alt={tickets.label} width={960} height={540} className="h-auto w-full" />
            <div className="self-center">
              <h2 id="ticket-status" className="h-display text-3xl">{tickets.label}</h2>
              <p className="mt-2 mb-5" style={{ color: "var(--copy)" }}>{tickets.note}</p>
              <a className="btn-primary inline-flex" href={tickets.url} target="_blank" rel="noopener noreferrer">Comprar en Ticketplus ↗</a>
            </div>
          </>
        ) : (
          <div className="md:col-span-2">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--medal)" }}>Venta de boletos</p>
            <h2 id="ticket-status" className="h-display text-2xl md:text-3xl">Aún no hay boletos a la venta</h2>
            <p className="mt-2 mb-5" style={{ color: "var(--copy)" }}>Aquí estarán los enlaces oficiales de compra cuando se anuncie la próxima venta.</p>
            <Link className="btn-primary inline-flex" href="/schedule">Ver calendario →</Link>
          </div>
        )}
      </section>
    </div>
  );
}
