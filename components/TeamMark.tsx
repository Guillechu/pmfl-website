import Image from "next/image";
import type { Team } from "@/lib/types";

export default function TeamMark({ team, className = "h-12 w-12" }: { team: Team; className?: string }) {
  return (
    <div className={"relative shrink-0 " + className}>
      <Image src={team.logo} alt={team.name} fill sizes="(min-width: 960px) 238px, 144px" className="object-contain" />
    </div>
  );
}
