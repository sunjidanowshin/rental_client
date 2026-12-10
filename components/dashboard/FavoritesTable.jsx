"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { fetchFavorites, removeFavorite } from "@/lib/favorites";
import { formatPrice, formatRentalType } from "@/lib/equipment";

export default function FavoritesTable() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const items = await fetchFavorites();
        if (!cancelled) setFavorites(Array.isArray(items) ? items : []);
      } catch (loadError) {
        if (!cancelled) setError(loadError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  async function handleRemove(item) {
    if (removingId) return;

    setRemovingId(item.id);

    try {
      await removeFavorite(item.id);
      setFavorites((items) => items.filter((entry) => entry.id !== item.id));
      toast.success("Removed from favorites", {
        description: item.name,
      });
    } catch (removeError) {
      toast.error("Could not remove from favorites", {
        description: removeError.message,
      });
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
            Favorites
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/55">
            Equipment you saved for later. View the details or remove items you
            no longer need.
          </p>
        </div>
        <Link
          href="/equipment"
          className="btn btn-primary btn-sm font-semibold shadow-sm shadow-primary/20"
        >
          Browse equipment
        </Link>
      </header>

      <section className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm shadow-base-content/5">
        <div className="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3.5 sm:px-5">
          <p className="text-sm font-semibold text-base-content">
            {loading
              ? "Loading favorites…"
              : `${favorites.length} saved item${favorites.length === 1 ? "" : "s"}`}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-3"
            >
              <path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.6a4.5 4.5 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10Z" />
            </svg>
            Saved
          </span>
        </div>

        {error ? (
          <div className="p-5">
            <div className="rounded-xl border border-error/20 bg-error/5 p-4">
              <p className="text-sm font-semibold text-base-content">
                We could not load your favorites.
              </p>
              <p className="mt-1 text-xs text-base-content/55">{error}</p>
              <button
                type="button"
                onClick={() => setRetryKey((key) => key + 1)}
                className="btn btn-outline btn-sm mt-3 border-base-300 font-semibold"
              >
                Try again
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full min-w-[760px]">
              <thead>
                <tr className="border-base-300 text-[10px] uppercase tracking-wider text-base-content/45">
                  <th className="bg-base-200/50 font-bold">Equipment</th>
                  <th className="bg-base-200/50 font-bold">Location</th>
                  <th className="bg-base-200/50 font-bold">Rental price</th>
                  <th className="bg-base-200/50 font-bold">Availability</th>
                  <th className="bg-base-200/50 font-bold text-right">Actions</th>
                </tr>
              </thead>

              {loading ? (
                <tbody>
                  {Array.from({ length: 4 }).map((_, index) => (
                    <tr key={index} className="border-base-200 last:border-0">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <span className="skeleton size-11 rounded-xl" />
                          <span className="skeleton h-4 w-40" />
                        </div>
                      </td>
                      <td><span className="skeleton h-4 w-24" /></td>
                      <td><span className="skeleton h-4 w-20" /></td>
                      <td><span className="skeleton h-4 w-20" /></td>
                      <td><span className="skeleton ml-auto h-8 w-28" /></td>
                    </tr>
                  ))}
                </tbody>
              ) : favorites.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={5}>
                      <div className="px-4 py-12 text-center">
                        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-6"
                          >
                            <path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.6a4.5 4.5 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10Z" />
                          </svg>
                        </span>
                        <p className="mt-3 text-sm font-bold text-base-content">
                          No favorites yet
                        </p>
                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-base-content/50">
                          Tap Add to favorites on any listing to keep it here
                          for later.
                        </p>
                        <Link
                          href="/equipment"
                          className="btn btn-primary btn-sm mt-4 font-semibold"
                        >
                          Browse equipment
                        </Link>
                      </div>
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  {favorites.map((item) => (
                    <tr
                      key={item.id}
                      className="border-base-200 transition-colors hover:bg-base-200/40"
                    >
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-base-200">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                unoptimized
                                sizes="44px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[18rem] truncate text-sm font-bold text-base-content">
                              {item.name}
                            </p>
                            <p className="truncate text-xs text-base-content/45">
                              {item.category}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[14rem] truncate text-sm text-base-content/65">
                        {item.location || "—"}
                      </td>
                      <td className="whitespace-nowrap">
                        <p className="text-sm font-extrabold text-base-content">
                          {formatPrice(item.rentalPrice)}
                          <span className="ml-1 text-[11px] font-medium text-base-content/45">
                            / {formatRentalType(item.rentalType).toLowerCase()}
                          </span>
                        </p>
                      </td>
                      <td>
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                            item.isAvailable
                              ? "bg-success/10 text-success"
                              : "bg-base-content/10 text-base-content/60"
                          }`}
                        >
                          {item.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </td>
                      <td>
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/equipment/${item.id}`}
                            className="btn btn-primary btn-sm font-semibold shadow-sm shadow-primary/20"
                          >
                            View details
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemove(item)}
                            disabled={removingId === item.id}
                            aria-busy={removingId === item.id}
                            className="btn btn-outline btn-sm border-base-300 font-semibold text-error hover:border-error/30 hover:bg-error/5"
                          >
                            {removingId === item.id ? (
                              <span className="loading loading-spinner loading-xs" />
                            ) : (
                              "Remove"
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
