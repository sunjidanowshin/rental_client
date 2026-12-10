"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import EquipmentForm from "@/components/dashboard/EquipmentForm";
import { fetchManagedEquipment } from "@/lib/equipment-api";

export default function EditEquipment({ equipmentId }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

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

  if (loading) {
    return (
      <div className="space-y-5">
        <span className="skeleton block h-8 w-56" />
        <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className="skeleton block h-11 w-full rounded-xl" />
            ))}
          </div>
          <span className="skeleton block h-72 w-full rounded-2xl" />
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

  return <EquipmentForm mode="edit" item={item} />;
}
