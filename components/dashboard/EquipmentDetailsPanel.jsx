"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteEquipment, fetchManagedEquipment } from "@/lib/equipment-api";
import { formatPrice, formatRentalType } from "@/lib/equipment";
import {
  formatDateTime,
  statusBadgeClasses,
  titleCase,
} from "@/lib/display";

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-sm text-base-content/50">{label}</dt>
      <dd className="text-right text-sm font-semibold text-base-content">
        {value || "—"}
      </dd>
    </div>
  );
}

export default function EquipmentDetailsPanel({ equipmentId }) {
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await fetchManagedEquipment(equipmentId);
        if (!cancelled) setItem(result);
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
  }, [equipmentId, retryKey]);

  async function handleDelete() {
    if (!item || deleting) return;

    const confirmed = window.confirm(
      `Delete "${item.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeleting(true);

    try {
      await deleteEquipment(item.id);
      toast.success("Equipment deleted", { description: item.name });
      router.push("/dashboard/equipment");
      router.refresh();
    } catch (deleteError) {
      toast.error("Could not delete the equipment", {
        description: deleteError.message,
      });
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <span className="skeleton block h-8 w-64" />
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <span className="skeleton block aspect-[4/3] w-full rounded-2xl" />
          <div className="space-y-3 rounded-2xl border border-base-300 bg-base-100 p-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className="skeleton block h-9 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-error/20 bg-error/5 p-5">
        <p className="font-semibold text-base-content">
          We could not load this equipment.
        </p>
        <p className="mt-1 text-sm text-base-content/60">{error}</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            className="btn btn-outline btn-sm border-base-300 font-semibold"
          >
            Try again
          </button>
          <Link
            href="/dashboard/equipment"
            className="btn btn-primary btn-sm font-semibold"
          >
            Back to equipment
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <nav aria-label="Breadcrumb" className="text-xs text-base-content/45">
            <Link href="/dashboard/equipment" className="hover:text-primary">
              Equipment
            </Link>{" "}
            / <span className="text-base-content/70">{item.name}</span>
          </nav>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
            {item.name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {item.status === "approved" ? (
            <Link
              href={`/equipment/${item.id}`}
              className="btn btn-outline btn-sm border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
            >
              Public page
            </Link>
          ) : null}
          <Link
            href={`/dashboard/equipment/${item.id}/edit`}
            className="btn btn-primary btn-sm font-semibold shadow-sm shadow-primary/20"
          >
            Update
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="btn btn-outline btn-sm border-base-300 font-semibold text-error hover:border-error/30 hover:bg-error/5"
          >
            {deleting ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              "Delete"
            )}
          </button>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-base-300 bg-base-200">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center text-sm text-base-content/40">
                No image available
              </div>
            )}
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-base-100/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-base-content shadow-sm">
                {item.category}
              </span>
              <span
                className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide shadow-sm ${statusBadgeClasses(
                  item.status,
                )}`}
              >
                {titleCase(item.status)}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5 sm:p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-base-content/45">
              Description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-base-content/65">
              {item.description}
            </p>

            <h2 className="mt-6 text-sm font-bold uppercase tracking-wider text-base-content/45">
              Rental terms
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-base-content/65">
              {item.terms}
            </p>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
              {formatRentalType(item.rentalType)} rental
            </p>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-base-content">
              {formatPrice(item.rentalPrice)}
              <span className="ml-1 text-sm font-medium text-base-content/45">
                / {item.rentalType}
              </span>
            </p>

            <dl className="mt-4 divide-y divide-base-300 border-t border-base-300">
              <DetailRow label="Category" value={item.category} />
              <DetailRow label="Location" value={item.location} />
              <DetailRow
                label="Available quantity"
                value={`${item.availableQuantity} unit${
                  item.availableQuantity === 1 ? "" : "s"
                }`}
              />
              <DetailRow label="Condition" value={item.condition} />
              <DetailRow label="Brand" value={item.brand} />
              <DetailRow label="Model" value={item.model} />
              <DetailRow label="Status" value={titleCase(item.status)} />
              <DetailRow
                label="Listed"
                value={formatDateTime(item.createdAt)}
              />
            </dl>
          </div>

          <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5 sm:p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-base-content/45">
              Owner
            </h2>
            <p className="mt-3 text-sm font-bold text-base-content">
              {item.owner?.name || "—"}
            </p>
            <p className="text-xs text-base-content/50">
              {item.owner?.email || "—"}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
