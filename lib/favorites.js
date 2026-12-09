"use client";

import { authedFetch } from "@/lib/authed-api";

export function fetchFavorites(options = {}) {
  return authedFetch("/favorites", options);
}

export function addFavorite(equipmentId) {
  return authedFetch("/favorites", {
    method: "POST",
    body: { equipmentId },
  });
}

export function removeFavorite(equipmentId) {
  return authedFetch(`/favorites/${encodeURIComponent(equipmentId)}`, {
    method: "DELETE",
  });
}

export function isFavorite(favorites, equipmentId) {
  return Array.isArray(favorites)
    ? favorites.some((favorite) => favorite.id === equipmentId)
    : false;
}
