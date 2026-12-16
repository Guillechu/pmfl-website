"use client";

import { cn } from "@/lib/utils";
import type { Sponsor } from "@/lib/types";

export default function SponsorCarousel({
  sponsors,
  className,
}: {
  sponsors: Sponsor[];
  className?: string;
}) {
  const loop = [...sponsors, ...sponsors];

  return (
    <div className={cn("sponsor-strip relative overflow-hidden", className)}>
      <div
        className="flex gap-10 py-6 will-change-transform animate-[marquee_90s_linear_infinite] hover:[animation-play-state:paused]"
        style={{ width: "max-content" }}
      >
        {loop.map((s, i) => (
          <div
            key={`${s.id}-${i}`}
            className="flex items-center gap-3 shrink-0 h-16 px-4"
            title={s.name}
          >
            {/* Logo (solo si lo tenemos), sobre fondo blanco para que se vea */}
            {s.logo && (
              <span className="flex h-10 items-center justify-center rounded dark:bg-white px-2">
                <img
                  src={s.logo}
                  alt={s.name}
                  className="max-h-10 w-auto max-w-[110px] object-contain"
                  loading="lazy"
                />
              </span>
            )}

            {/* Mantener el nombre visible si falta el logotipo. */}
            <span className={s.logo ? "sr-only" : "whitespace-nowrap font-medium"}>
              {s.name}
            </span>
          </div>
        ))}
      </div>

      {/* Animación */}
      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
