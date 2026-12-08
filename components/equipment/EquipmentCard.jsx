"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useSession } from "@/lib/auth-client";
import { formatPrice, formatRentalType } from "@/lib/equipment";

function MapPinIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function EquipmentCard({ item, index = 0 }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isNavigating, setIsNavigating] = useState(false);

  const detailsPath = `/equipment/${item.id}`;
  const unavailable = !item.isAvailable;

  function handleViewDetails() {
    if (isPending || isNavigating) return;

    if (!session) {
      router.push(`/login?redirect=${encodeURIComponent(detailsPath)}`);
      return;
    }

    setIsNavigating(true);
    router.push(detailsPath);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.06, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm shadow-base-content/5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-base-200">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover transition-transform duration-700 ${
              unavailable ? "grayscale-[35%]" : "group-hover:scale-105"
            }`}
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-base-content/40">
            No image available
          </div>
        )}

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <span className="inline-flex rounded-full bg-base-100/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-base-content shadow-sm backdrop-blur">
            {item.category}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm ${
              unavailable
                ? "bg-base-content/75 text-white"
                : "bg-success/95 text-success-content"
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${
                unavailable ? "bg-white/70" : "bg-white"
              }`}
            />
            {unavailable ? "Unavailable" : "Available"}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 min-h-[3.3rem] text-lg font-bold leading-snug tracking-tight text-base-content">
          {item.name}
        </h3>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-base-content/55">
          <MapPinIcon />
          <span className="truncate">{item.location}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full border border-base-300 bg-base-200/60 px-2.5 py-1 text-[11px] font-semibold text-base-content/65">
            {formatRentalType(item.rentalType)}
          </span>
          {item.condition ? (
            <span className="inline-flex rounded-full border border-base-300 px-2.5 py-1 text-[11px] font-semibold text-base-content/55">
              {item.condition}
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-base-300 pt-4">
            <p className="flex items-baseline gap-1">
              <span className="text-2xl font-extrabold tracking-tight text-base-content">
                {formatPrice(item.rentalPrice)}
              </span>
              <span className="text-xs font-medium text-base-content/50">
                / {item.rentalType}
              </span>
            </p>
            <span className="text-[11px] font-medium text-base-content/45">
              {item.availableQuantity > 0
                ? `${item.availableQuantity} available`
                : "Out of stock"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleViewDetails}
            disabled={isPending || isNavigating}
            aria-busy={isNavigating}
            className="btn btn-primary mt-4 w-full font-semibold shadow-sm shadow-primary/20 disabled:bg-base-300 disabled:text-base-content/40"
          >
            {isNavigating ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Opening…
              </>
            ) : (
              <>
                View details
                <ArrowIcon />
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
