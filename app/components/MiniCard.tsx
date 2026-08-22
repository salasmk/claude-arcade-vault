"use client";

// ===== app/components/MiniCard.tsx =====
// Portado desde references/templates/home-about/home.jsx (componente MiniCard).

import { useRouter } from "next/navigation";
import type { Game } from "@/app/data/games";

export default function MiniCard({ game }: { game: Game }) {
  const router = useRouter();

  return (
    <div className="mini-card" onClick={() => router.push(`/games/${game.id}`)}>
      <div className="mini-cover">
        <div className={"cover-bg " + game.cover}></div>
      </div>
      <div className="mini-meta">
        <div className="mini-title">{game.title}</div>
        <div className="mini-cat">{game.cat}</div>
      </div>
    </div>
  );
}
