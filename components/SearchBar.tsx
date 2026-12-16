"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Result =
  | { kind: "team"; id: string; label: string; sub: string; href: string }
  | { kind: "player"; id: string; label: string; sub: string; href: string };

interface SearchTeam {
  id: string;
  name: string;
  city: string;
  abbreviation: string;
  conference: string;
}
interface SearchPlayer {
  id: string;
  name: string;
  teamId: string;
  position: string;
}
interface SearchIndex {
  teams: SearchTeam[];
  players: SearchPlayer[];
}

const VACIO: SearchIndex = { teams: [], players: [] };

/**
 * El índice se pide a /api/search la primera vez que alguien abre el
 * buscador, no al cargar la página: importarlo aquí metería data/*.json
 * entero en el bundle de cliente de TODAS las páginas (el buscador está
 * en el Navbar). Se guarda a nivel de módulo para pedirlo una sola vez
 * por sesión, aunque haya varias instancias (escritorio y móvil).
 */
let cache: SearchIndex | null = null;
let enVuelo: Promise<SearchIndex> | null = null;

function cargarIndice(): Promise<SearchIndex> {
  if (cache) return Promise.resolve(cache);
  if (!enVuelo) {
    enVuelo = fetch("/api/search")
      .then((r) => (r.ok ? r.json() : VACIO))
      .then((data: SearchIndex) => {
        cache = data;
        return data;
      })
      .catch(() => VACIO)
      .finally(() => {
        enVuelo = null;
      });
  }
  return enVuelo;
}

export default function SearchBar({ className }: { className?: string }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState<SearchIndex>(cache ?? VACIO);
  const [cargando, setCargando] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Se descarga al primer contacto con el buscador, no antes.
  useEffect(() => {
    if (!open || cache) return;
    let vivo = true;
    setCargando(true);
    cargarIndice().then((data) => {
      if (!vivo) return;
      setIndex(data);
      setCargando(false);
    });
    return () => {
      vivo = false;
    };
  }, [open]);

  const { teams, players } = index;

  const results = useMemo<Result[]>(() => {
    if (q.trim().length < 2) return [];
    const needle = q.toLowerCase();
    const teamResults: Result[] = teams
      .filter((t) =>
        t.name.toLowerCase().includes(needle) ||
        t.city.toLowerCase().includes(needle) ||
        t.abbreviation.toLowerCase().includes(needle)
      )
      .slice(0, 5)
      .map((t) => ({
        kind: "team",
        id: t.id,
        label: t.name,
        sub: t.conference ? `${t.city} · ${t.conference}` : t.city,
        href: `/teams/${t.id}`,
      }));

    const playerResults: Result[] = players
      .filter((p) => p.name.toLowerCase().includes(needle))
      .slice(0, 5)
      .map((p) => {
        const team = teams.find((t) => t.id === p.teamId);
        return {
          kind: "player",
          id: p.id,
          label: p.name,
          sub: `${p.position} · ${team?.name ?? "Free Agent"}`,
          href: `/teams/${p.teamId}`,
        };
      });

    return [...teamResults, ...playerResults];
  }, [q]);

  // Close on outside click
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-navy/55 dark:text-white/50"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3-3" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          aria-label="Buscar equipos o jugadores" placeholder="Buscar equipos o jugadores…"
          className="w-full rounded-md bg-brand-navy/[0.04] dark:bg-white/5 border border-brand-navy/10 dark:border-white/10 pl-9 pr-3 py-2 text-sm text-brand-navy dark:text-white placeholder-brand-navy/40 dark:placeholder-white/40 outline-none focus:border-brand-gold/50 focus:bg-brand-navy/[0.07] focus:dark:bg-white/10 transition-colors"
        />
      </div>

      {open && q.trim().length >= 2 && (
        <div className="absolute z-50 mt-2 w-full rounded-md border border-brand-navy/10 dark:border-white/10 bg-white/95 dark:bg-brand-navy-800/95 backdrop-blur-md shadow-card overflow-hidden animate-fade-in">
          {results.length === 0 ? (
            <div className="px-3 py-3 text-sm text-brand-navy/60 dark:text-white/60">
              {cargando ? "Buscando…" : "Sin resultados."}
            </div>
          ) : (
            <ul className="max-h-80 overflow-auto py-1">
              {results.map((r) => (
                <li key={`${r.kind}-${r.id}`}>
                  <Link
                    href={r.href}
                    onClick={() => { setOpen(false); setQ(""); }}
                    className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-brand-navy/[0.04] hover:dark:bg-white/5"
                  >
                    <div>
                      <div className="text-sm text-brand-navy dark:text-white">{r.label}</div>
                      <div className="text-xs text-brand-navy/55 dark:text-white/50">{r.sub}</div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-brand-gold-700 dark:text-brand-gold-300">
                      {r.kind}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
