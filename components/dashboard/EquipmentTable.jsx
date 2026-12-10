"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import {
  deleteEquipment,
  fetchAllEquipment,
  fetchMyEquipment,
  updateEquipmentStatus,
} from "@/lib/equipment-api";
import { formatPrice, formatRentalType } from "@/lib/equipment";
import { statusBadgeClasses, titleCase } from "@/lib/display";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusBadgeClasses(
        status,
      )}`}
    >
      {titleCase(status)}
    </span>
  );
}

export default function EquipmentTable() {
  const { data: session } = useSession();
  const role = session?.user?.role || "owner";
  const isAdmin = role === "admin";

  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [actionId, setActionId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = isAdmin
          ? await fetchAllEquipment({ status: statusFilter })
          : await fetchMyEquipment();
        if (!cancelled) setItems(Array.isArray(result) ? result : []);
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
  }, [isAdmin, statusFilter, retryKey]);

  async function handleStatusChange(item, status) {
    const key = `${item.id}:${status}`;

    if (actionId) return;

    setActionId(key);

    try {
      const updated = await updateEquipmentStatus(item.id, status);
      setItems((previous) =>
        previous.map((entry) =>
          entry.id === item.id
            ? { ...entry, ...(updated || {}), status }
            : entry,
        ),
      );
      toast.success(
        status === "approved" ? "Equipment approved" : "Equipment rejected",
        { description: item.name },
      );
    } catch (actionError) {
      toast.error("Could not update the equipment status", {
        description: actionError.message,
      });
    } finally {
      setActionId("");
    }
  }

  async function handleDelete(item) {
    if (actionId) return;

    const confirmed = window.confirm(
      `Delete "${item.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setActionId(`${item.id}:delete`);

    try {
      await deleteEquipment(item.id);
      setItems((previous) => previous.filter((entry) => entry.id !== item.id));
      toast.success("Equipment deleted", { description: item.name });
    } catch (actionError) {
      toast.error("Could not delete the equipment", {
        description: actionError.message,
      });
    } finally {
      setActionId("");
    }
  }

  const columnCount = isAdmin ? 7 : 6;
  const emptyMessage = isAdmin
    ? statusFilter
      ? `There is no ${statusFilter} equipment right now.`
      : "No equipment has been listed yet."
    : "You have not listed any equipment yet. Add your first item to start renting.";

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
            {isAdmin ? "All equipment" : "My equipment"}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/55">
            {isAdmin
              ? "Review every listing, approve or reject pending items, and keep details accurate."
              : "Manage your listings, update details, and track approval status."}
          </p>
        </div>
        {isAdmin ? (
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-base-300 bg-base-100 p-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                aria-pressed={statusFilter === tab.value}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  statusFilter === tab.value
                    ? "bg-primary text-primary-content"
                    : "text-base-content/55 hover:bg-base-200 hover:text-base-content"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <Link
            href="/dashboard/equipment/new"
            className="btn btn-primary btn-sm font-semibold shadow-sm shadow-primary/20"
          >
            Add equipment
          </Link>
        )}
      </header>

      <section className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm shadow-base-content/5">
        <div className="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3.5 sm:px-5">
          <p className="text-sm font-semibold text-base-content">
            {loading
              ? "Loading equipment…"
              : `${items.length} item${items.length === 1 ? "" : "s"}`}
          </p>
          {isAdmin ? (
            <span className="text-[10px] font-bold uppercase tracking-wide text-base-content/40">
              Approve, reject, update, or delete
            </span>
          ) : null}
        </div>

        {error ? (
          <div className="p-5">
            <div className="rounded-xl border border-error/20 bg-error/5 p-4">
              <p className="text-sm font-semibold text-base-content">
                We could not load the equipment.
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
            <table className="table w-full min-w-[880px]">
              <thead>
                <tr className="border-base-300 text-[10px] uppercase tracking-wider text-base-content/45">
                  <th className="bg-base-200/50 font-bold">Equipment</th>
                  <th className="bg-base-200/50 font-bold">Category</th>
                  <th className="bg-base-200/50 font-bold">Rental price</th>
                  <th className="bg-base-200/50 font-bold">Available</th>
                  {isAdmin ? (
                    <th className="bg-base-200/50 font-bold">Owner</th>
                  ) : null}
                  <th className="bg-base-200/50 font-bold">Status</th>
                  <th className="bg-base-200/50 font-bold text-right">Actions</th>
                </tr>
              </thead>

              {loading ? (
                <tbody>
                  {Array.from({ length: 4 }).map((_, index) => (
                    <tr key={index} className="border-base-200 last:border-0">
                      {Array.from({ length: columnCount }).map(
                        (__, columnIndex) => (
                          <td key={columnIndex} className="px-4 py-4">
                            <span className="skeleton block h-4 w-full max-w-[7rem]" />
                          </td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              ) : items.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={columnCount}>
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
                            <path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z" />
                            <path d="m3 7.5 9 4.5 9-4.5M12 12v9" />
                          </svg>
                        </span>
                        <p className="mt-3 text-sm font-bold text-base-content">
                          No equipment to show
                        </p>
                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-base-content/50">
                          {emptyMessage}
                        </p>
                        {!isAdmin ? (
                          <Link
                            href="/dashboard/equipment/new"
                            className="btn btn-primary btn-sm mt-4 font-semibold"
                          >
                            Add equipment
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  {items.map((item) => {
                    const busy = actionId.startsWith(`${item.id}:`);

                    return (
                      <tr
                        key={item.id}
                        className="border-base-200 transition-colors hover:bg-base-200/40"
                      >
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-base-200">
                              {item.image ? (
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  fill
                                  unoptimized
                                  sizes="48px"
                                  className="object-cover"
                                />
                              ) : null}
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-[15rem] truncate text-sm font-bold text-base-content">
                                {item.name}
                              </p>
                              <p className="max-w-[15rem] truncate text-xs text-base-content/45">
                                {item.location || "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="max-w-[12rem] truncate text-sm text-base-content/65">
                          {item.category}
                        </td>
                        <td className="whitespace-nowrap">
                          <p className="text-sm font-extrabold text-base-content">
                            {formatPrice(item.rentalPrice)}
                          </p>
                          <p className="text-[11px] text-base-content/45">
                            / {formatRentalType(item.rentalType).toLowerCase()}
                          </p>
                        </td>
                        <td className="text-sm font-medium text-base-content">
                          {item.availableQuantity}
                        </td>
                        {isAdmin ? (
                          <td>
                            <p className="max-w-[11rem] truncate text-sm font-medium text-base-content">
                              {item.owner?.name || "—"}
                            </p>
                            <p className="max-w-[11rem] truncate text-xs text-base-content/45">
                              {item.owner?.email || "—"}
                            </p>
                          </td>
                        ) : null}
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td>
                          <div className="flex flex-wrap justify-end gap-1.5">
                            {isAdmin && item.status !== "approved" ? (
                              <button
                                type="button"
                                onClick={() => handleStatusChange(item, "approved")}
                                disabled={Boolean(actionId)}
                                className="btn btn-success btn-xs font-bold text-success-content"
                              >
                                {actionId === `${item.id}:approved` ? (
                                  <span className="loading loading-spinner loading-xs" />
                                ) : (
                                  "Approve"
                                )}
                              </button>
                            ) : null}
                            {isAdmin && item.status !== "rejected" ? (
                              <button
                                type="button"
                                onClick={() => handleStatusChange(item, "rejected")}
                                disabled={Boolean(actionId)}
                                className="btn btn-error btn-xs font-bold text-error-content"
                              >
                                {actionId === `${item.id}:rejected` ? (
                                  <span className="loading loading-spinner loading-xs" />
                                ) : (
                                  "Reject"
                                )}
                              </button>
                            ) : null}
                            <Link
                              href={`/dashboard/equipment/${item.id}`}
                              className="btn btn-ghost btn-xs font-semibold text-base-content/65 hover:bg-base-200"
                            >
                              View
                            </Link>
                            <Link
                              href={`/dashboard/equipment/${item.id}/edit`}
                              className="btn btn-outline btn-xs border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
                            >
                              Update
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              disabled={Boolean(actionId)}
                              className="btn btn-ghost btn-xs font-semibold text-error hover:bg-error/10"
                            >
                              {actionId === `${item.id}:delete` ? (
                                <span className="loading loading-spinner loading-xs" />
                              ) : (
                                "Delete"
                              )}
                            </button>
                          </div>
                          {busy ? <span className="sr-only">Updating</span> : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              )}
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
