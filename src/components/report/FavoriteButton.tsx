"use client";

import { useState } from "react";
import { useFavorite } from "@/hooks/useFavorite";
import { StarIcon } from "@/components/ui/icons";

export function FavoriteButton({
  reportId,
  initialFavorite,
}: {
  reportId: string;
  initialFavorite: boolean;
}) {
  const [favorite, setFavorite] = useState(initialFavorite);
  const mutation = useFavorite();

  const handleClick = () => {
    const next = !favorite;
    setFavorite(next);
    mutation.mutate({ reportId, favorite: next });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={favorite}
      aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-bg-elevated"
    >
      <StarIcon
        fill={favorite ? "var(--warning)" : "none"}
        stroke={favorite ? "var(--warning)" : "currentColor"}
      />
    </button>
  );
}
