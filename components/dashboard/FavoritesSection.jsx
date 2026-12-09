"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { fetchFavorites, removeFavorite } from "@/lib/favorites";
import { formatPrice, formatRentalType } from "@/lib/equipment";

function HeartIcon({ filled = false }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.6a4.5 4.5 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13M10 11v5M14 11v5" />
    </svg>
  );
}

function FavoriteSkeleton() {
  return (
    <div className="flex gap-3 rounded-2xl border border-base-300 p-3">
      <div className="skeleton size-20 shrink-0 rounded-xl" />
      <div className="flex-1 space-y-2 py-1">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
      </div>
    </div>
  );
}

export default function FavoritesSection() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetchFavorites()
      .then((items) => {
        if (cancelled) return;
        setFavorites(Array.isArray(items) ? items : []);
        setError("");
      })
      .catch((fetchError) => {
        if (!cancelled) {
          setError(fetchError.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  function retry() {
    setLoading(true);
    setError("");
    setRetryKey((key) => key + 1);
  }

  async function handleRemove(equipmentId) {
    if (removingId) return;

    setRemovingId(equipmentId);

    try {
      await removeFavorite(equipmentId);
      setFavorites((items) =>
        items.filter((item) => item.id !== equipmentId),
      );
      toast.success("Removed from favorites");
    } catch (removeError) {
      toast.error("Could not remove from favorites", {
        description: removeError.message,
      });
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <article className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-base-content">
            <span className="text-primary">
              <HeartIcon filled />
            </span>
            Saved equipment
          </h2>
          <p className="mt-1 text-sm text-base-content/55">
            Your shortlist is synced to your account.
          </p>
        </div>
        {!loading && !error ? (
          <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
            {favorites.length} saved
          </span>
        ) : null}
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">
          <FavoriteSkeleton />
          <FavoriteSkeleton />
        </div>
      ) : error ? (
        <div className="mt-5 rounded-2xl border border-error/20 bg-error/5 p-4 text-sm">
          <p className="font-medium text-base-content">
            We could not load your favorites.
          </p>
          <p className="mt-1 text-xs text-base-content/55">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="btn btn-outline btn-sm mt-3 border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
          >
            Try again
          </button>
        </div>
      ) : favorites.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-base-300 bg-base-200/40 p-6 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-primary/10 text-primary">
            <HeartIcon />
          </span>
          <p className="mt-3 text-sm font-semibold text-base-content">
            No favorites yet
          </p>
          <p className="mt-1 text-xs leading-relaxed text-base-content/50">
            Tap Add to favorites on any listing to keep it here.
          </p>
          <Link
            href="/equipment"
            className="btn btn-primary btn-sm mt-4 font-semibold shadow-sm shadow-primary/20"
          >
            Browse equipment
          </Link>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {favorites.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-base-300 p-3 transition-colors hover:border-primary/30 sm:flex-row sm:items-center"
            >
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-base-200">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wide text-base-content/40">
                  {item.category}
                </p>
                <p className="mt-0.5 line-clamp-1 text-sm font-bold text-base-content">
                  {item.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-base-content/50">
                  {item.location}
                </p>
                <p className="mt-1 text-sm font-extrabold text-base-content">
                  {formatPrice(item.rentalPrice)}
                  <span className="ml-1 text-[11px] font-medium text-base-content/45">
                    / {formatRentalType(item.rentalType).toLowerCase()}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2 sm:shrink-0">
                <Link
                  href={`/equipment/${item.id}`}
                  className="btn btn-primary btn-sm font-semibold shadow-sm shadow-primary/20"
                >
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  disabled={removingId === item.id}
                  aria-busy={removingId === item.id}
                  aria-label={`Remove ${item.name} from favorites`}
                  className="btn btn-ghost btn-sm btn-square text-base-content/45 hover:bg-error/10 hover:text-error"
                >
                  {removingId === item.id ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    <TrashIcon />
                  )}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
