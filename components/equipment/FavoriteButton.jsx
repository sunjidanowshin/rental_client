"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  addFavorite,
  fetchFavorites,
  isFavorite,
  removeFavorite,
} from "@/lib/favorites";

function HeartIcon({ filled }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.6a4.5 4.5 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10Z" />
    </svg>
  );
}

export default function FavoriteButton({ equipmentId }) {
  const [saved, setSaved] = useState(false);
  const [checking, setChecking] = useState(true);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchFavorites()
      .then((favorites) => {
        if (!cancelled) {
          setSaved(isFavorite(favorites, equipmentId));
        }
      })
      .catch(() => {
        // Keep the button usable even if the initial check fails.
        if (!cancelled) {
          setSaved(false);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setChecking(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [equipmentId]);

  async function handleToggle() {
    if (checking || working) return;

    setWorking(true);

    try {
      if (saved) {
        await removeFavorite(equipmentId);
        setSaved(false);
        toast.success("Removed from favorites");
      } else {
        await addFavorite(equipmentId);
        setSaved(true);
        toast.success("Added to favorites", {
          description: "You can find it in your dashboard favorites.",
        });
      }
    } catch (error) {
      toast.error(
        saved ? "Could not remove from favorites" : "Could not add to favorites",
        { description: error.message },
      );
    } finally {
      setWorking(false);
    }
  }

  const busy = checking || working;

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-busy={busy}
      aria-pressed={saved}
      className={`btn w-full font-semibold ${
        saved
          ? "border-primary/30 bg-primary/10 text-primary hover:border-primary/50 hover:bg-primary/15"
          : "btn-outline border-base-300 text-base-content hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
      }`}
    >
      {busy ? (
        <>
          <span className="loading loading-spinner loading-xs" />
          {checking ? "Checking favorites…" : "Saving…"}
        </>
      ) : (
        <>
          <HeartIcon filled={saved} />
          {saved ? "Remove from favorites" : "Add to favorites"}
        </>
      )}
    </button>
  );
}
