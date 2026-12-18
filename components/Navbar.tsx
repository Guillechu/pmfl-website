"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LeagueMark from "./LeagueMark";
import SearchBar from "./SearchBar";
import ThemeToggle from "./ThemeToggle";
import PanamaFlag from "./PanamaFlag";
import weekly from "@/data/weekly.json";

const main = [
  ["/", "Inicio"], ["/schedule", "Calendario"], ["/teams", "Equipos"],
  ["/stats", "Estadísticas"], ["/news", "Noticias"], ["/media", "Videos"], ["/gallery", "Galería"],
];
const league = [
  ["/about", "Nosotros"], ["/sponsors", "Patrocinadores"], ["/contact", "Contacto"],
];

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    function dismiss(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function item([href, label]: string[]) {
    const active = path === href || (href !== "/" && path.startsWith(href + "/"));
    return <Link key={href} href={href} aria-current={active ? "page" : undefined}
      onClick={() => setOpen(false)}>{label}</Link>;
  }
  return (
    <header className="mast" ref={root}>
      <div className="container-page mast-row">
        <Link href="/" onClick={() => setOpen(false)} aria-label="PMFL · Inicio">
          <LeagueMark className="mast-logo" />
        </Link>
        <nav className="mast-main" aria-label="Principal">{main.map(item)}{league.map(item)}</nav>
        <nav className="mast-short" aria-label="Accesos rápidos">{[main[1],main[3]].map(item)}</nav>
        {weekly.tickets.enInicio !== false && (
          <a className="btn-primary mast-tickets" href={weekly.tickets.url}
            target="_blank" rel="noopener noreferrer">Boletos</a>
        )}
        <span className="mast-country"><PanamaFlag className="w-6 h-4" /> Panamá</span>
        <button type="button" ref={button} onClick={() => setOpen(!open)}
          aria-expanded={open} aria-label={open ? "Cerrar menú" : "Menú, búsqueda y apariencia"}
          aria-controls="league-menu" className="mast-toggle">
          <span>Menú</span>
          <svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d={open ? "M5 5L19 19M5 19L19 5" : "M2 5H22M2 12H22M2 19H22"} />
          </svg>
        </button>
        {open && (
          <div id="league-menu" className="mast-drawer" onClick={e => {
            if ((e.target as HTMLElement).closest('a')) setOpen(false);
          }}>
            <SearchBar />
            <nav aria-label="Menú de la liga">
              <div className="mast-mobile">{main.map(item)}{league.map(item)}</div>
              {item(["/about#reglas", "Reglamento"])}
              {weekly.tickets.enInicio !== false && (
                <a href={weekly.tickets.url} target="_blank" rel="noopener noreferrer">Boletos · {weekly.tickets.label}</a>
              )}
            </nav>
            <div className="flex items-center justify-between pt-3 text-sm">Apariencia <ThemeToggle /></div>
          </div>
        )}
      </div>
      <nav className="league-shortcuts" aria-label="La liga">
        {league.map(item)}
      </nav>
    </header>
  );
}
