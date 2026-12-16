"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Sponsor } from "@/lib/types";

export default function SponsorCarousel({
  sponsors,
  className,
}: {
  sponsors: Sponsor[];
  className?: string;
}) {
  const [paused, setPaused] = useState(false);
  if (!sponsors.length) return null;

  return (
    <div className={cn("partner-ribbon", className)}>
      <div className="sponsor-strip" role="region" aria-label="Marcas que apoyan a la PMFL" tabIndex={0}>
        <div className="partner-track" style={{
          animationPlayState: paused ? "paused" : undefined,
          animationDuration: Math.max(40, sponsors.length * 3.5) + "s",
        }}>
          {/* La segunda vuelta solo permite que la animación sea continua. */}
          {[0, 1].map(copy => (
            <ul key={copy} aria-hidden={copy === 1}>
              {sponsors.map(s => (
                <li key={s.id}>
                  {s.logo && <img src={s.logo} alt="" loading="lazy" />}
                  <span>{s.name}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Reanudar carrusel de marcas" : "Pausar carrusel de marcas"}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={paused ? "M6 3L21 12L6 21Z" : "M5 4H10V20H5ZM14 4H19V20H14Z"} />
        </svg>
      </button>
    </div>
  );
}
