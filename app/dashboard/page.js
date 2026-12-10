"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardIcon from "@/components/dashboard/DashboardIcon";
import { authedFetch } from "@/lib/authed-api";
import { useSession } from "@/lib/auth-client";
import { formatMoney } from "@/lib/booking";
import { formatRole, getInitials } from "@/lib/display";

const QUICK_ACTIONS = {
  customer: [
    {
      href: "/equipment",
      label: "Browse equipment",
      description: "Find your next rental from verified owners.",
      icon: "box",
    },
    {
      href: "/dashboard/rentals",
      label: "My rentals",
      description: "Track dates, payment, and booking status.",
      icon: "calendar",
    },
    {
      href: "/dashboard/favorites",
      label: "Favorites",
      description: "Revisit the equipment you saved.",
      icon: "heart",
    },
  ],
  owner: [
    {
      href: "/dashboard/equipment/new",
      label: "Add equipment",
      description: "List new gear for customers to rent.",
      icon: "plus",
    },
    {
      href: "/dashboard/equipment",
      label: "My equipment",
      description: "Review approvals and manage listings.",
      icon: "box",
    },
    {
      href: "/dashboard/analytics",
      label: "Analytics",
      description: "See earnings and rental performance.",
      icon: "chart",
    },
  ],
  admin: [
    {
      href: "/dashboard/users",
      label: "All users",
      description: "Manage roles across the platform.",
      icon: "users",
    },
    {
      href: "/dashboard/equipment",
      label: "All equipment",
      description: "Approve, reject, update, or remove listings.",
      icon: "box",
    },
    {
      href: "/dashboard/rentals",
      label: "All rentals",
      description: "Monitor every booking and payment.",
      icon: "calendar",
    },
  ],
};

function StatCard({ label, value, hint }) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5">
      <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45">
        {label}
      </p>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-base-content/45">{hint}</p>
      ) : null}
    </div>
  );
}

function buildStats(role, data) {
  if (role === "admin") {
    return [
      { label: "Total users", value: data.totalUsers ?? 0 },
      { label: "Total equipment", value: data.totalEquipment ?? 0 },
      { label: "Total bookings", value: data.totalBookings ?? 0 },
      {
        label: "Pending approvals",
        value: data.pendingApprovals ?? 0,
        hint: "Equipment waiting for review",
      },
      {
        label: "Completed rentals",
        value: data.completedRentals ?? 0,
      },
      {
        label: "Total revenue",
        value: formatMoney(data.totalRevenue ?? 0),
        hint: "Paid transactions",
      },
    ];
  }

  if (role === "owner") {
    return [
      { label: "Equipment listed", value: data.totalListedEquipment ?? 0 },
      { label: "Completed rentals", value: data.completedRentals ?? 0 },
      {
        label: "Total earnings",
        value: formatMoney(data.totalEarnings ?? 0),
        hint: "Paid transactions",
      },
      {
        label: "Active bookings",
        value: data.activeBookings ?? 0,
        hint: "Pending, confirmed, or active",
      },
    ];
  }

  return [
    { label: "My rentals", value: data.totalBookings ?? 0 },
    {
      label: "Awaiting payment",
      value: data.pendingPayments ?? 0,
      hint: "Complete checkout to confirm",
    },
    { label: "Favorites", value: data.totalFavorites ?? 0 },
    { label: "Completed rentals", value: data.completedRentals ?? 0 },
  ];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;
  const role = user?.role || "customer";

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!user?.id) return undefined;

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        let data;

        if (role === "admin") {
          data = await authedFetch("/analytics/admin");
        } else if (role === "owner") {
          const [analytics, bookings] = await Promise.all([
            authedFetch("/analytics/owner"),
            authedFetch("/bookings/owner"),
          ]);
          const activeBookings = Array.isArray(bookings)
            ? bookings.filter((booking) =>
                ["pending", "confirmed", "active"].includes(
                  booking.bookingStatus,
                ),
              ).length
            : 0;

          data = { ...analytics, activeBookings };
        } else {
          const [bookings, favorites] = await Promise.all([
            authedFetch("/bookings/my"),
            authedFetch("/favorites"),
          ]);
          const bookingList = Array.isArray(bookings) ? bookings : [];

          data = {
            totalBookings: bookingList.length,
            pendingPayments: bookingList.filter(
              (booking) => booking.paymentStatus === "pending",
            ).length,
            completedRentals: bookingList.filter(
              (booking) => booking.bookingStatus === "completed",
            ).length,
            totalFavorites: Array.isArray(favorites) ? favorites.length : 0,
          };
        }

        if (!cancelled) setStats(data);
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
  }, [role, user?.id, retryKey]);

  if (!user) return null;

  const firstName = user.name?.trim().split(/\s+/)[0] || "there";
  const cards = stats ? buildStats(role, stats) : [];
  const actions = QUICK_ACTIONS[role] || QUICK_ACTIONS.customer;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-primary/10"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {user.image ? (
              <span
                className="size-14 shrink-0 rounded-2xl bg-cover bg-center ring-2 ring-primary/10"
                style={{ backgroundImage: `url(${user.image})` }}
                role="img"
                aria-label={`${user.name}'s profile photo`}
              />
            ) : (
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-lg font-extrabold text-primary">
                {getInitials(user.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                {formatRole(role)} dashboard
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
                Welcome back, {firstName}.
              </h1>
              <p className="mt-1 truncate text-sm text-base-content/55">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/dashboard/profile"
              className="btn btn-outline btn-sm border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
            >
              Edit profile
            </Link>
            <Link
              href="/equipment"
              className="btn btn-primary btn-sm font-semibold shadow-sm shadow-primary/20"
            >
              Browse equipment
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-base-300 bg-base-100 p-5"
            >
              <span className="skeleton block h-3 w-24" />
              <span className="skeleton mt-4 block h-8 w-20" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-error/20 bg-error/5 p-5">
          <p className="font-semibold text-base-content">
            We could not load your dashboard summary.
          </p>
          <p className="mt-1 text-sm text-base-content/60">{error}</p>
          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            className="btn btn-outline btn-sm mt-3 border-base-300 font-semibold"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
      )}

      <section className="grid auto-rows-fr gap-4 md:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex h-full flex-col rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-content">
              <DashboardIcon name={action.icon} className="size-5" />
            </span>
            <p className="mt-4 text-sm font-bold text-base-content">
              {action.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-base-content/50">
              {action.description}
            </p>
          </Link>
        ))}
      </section>
    </div>
  );
}
