"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { authedFetch } from "@/lib/authed-api";
import { useSession } from "@/lib/auth-client";
import { formatMoney } from "@/lib/booking";
import { formatMonth } from "@/lib/display";

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid #fecaca",
  fontSize: 12,
  boxShadow: "0 10px 30px rgba(28, 25, 23, 0.08)",
};

function StatCard({ label, value, hint }) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5">
      <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45">
        {label}
      </p>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-base-content">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-base-content/45">{hint}</p>
      ) : null}
    </div>
  );
}

function ChartCard({ title, description, hasData, children }) {
  return (
    <section className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5 sm:p-6">
      <div>
        <h2 className="text-base font-bold text-base-content">{title}</h2>
        <p className="mt-1 text-xs text-base-content/50">{description}</p>
      </div>

      <div className="mt-5">
        {hasData ? (
          <div className="h-72 w-full">{children}</div>
        ) : (
          <div className="grid h-72 place-items-center rounded-xl border border-dashed border-base-300 bg-base-200/40 px-4 text-center">
            <div>
              <p className="text-sm font-semibold text-base-content">
                No data yet
              </p>
              <p className="mt-1 text-xs text-base-content/50">
                This chart fills in as bookings and payments are recorded.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function AnalyticsView() {
  const { data: session } = useSession();
  const role = session?.user?.role || "owner";
  const isAdmin = role === "admin";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await authedFetch(
          isAdmin ? "/analytics/admin" : "/analytics/owner",
        );
        if (!cancelled) setData(result);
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
  }, [isAdmin, retryKey]);

  if (loading) {
    return (
      <div className="space-y-5">
        <span className="skeleton block h-8 w-52" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-base-300 bg-base-100 p-5"
            >
              <span className="skeleton block h-3 w-24" />
              <span className="skeleton mt-4 block h-8 w-24" />
            </div>
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <span className="skeleton block h-80 w-full rounded-2xl" />
          <span className="skeleton block h-80 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-error/20 bg-error/5 p-5">
        <p className="font-semibold text-base-content">
          We could not load the analytics.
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
    );
  }

  const monthly = isAdmin
    ? Array.isArray(data?.monthlyBookingStats)
      ? data.monthlyBookingStats
      : []
    : Array.isArray(data?.monthlyEarnings)
      ? data.monthlyEarnings
      : [];

  const stats = isAdmin
    ? [
        { label: "Total users", value: data?.totalUsers ?? 0 },
        { label: "Total equipment", value: data?.totalEquipment ?? 0 },
        { label: "Total bookings", value: data?.totalBookings ?? 0 },
        {
          label: "Pending approvals",
          value: data?.pendingApprovals ?? 0,
          hint: "Equipment awaiting review",
        },
        { label: "Completed rentals", value: data?.completedRentals ?? 0 },
        {
          label: "Total revenue",
          value: formatMoney(data?.totalRevenue ?? 0),
          hint: "Paid transactions",
        },
      ]
    : [
        {
          label: "Listed equipment",
          value: data?.totalListedEquipment ?? 0,
        },
        { label: "Completed rentals", value: data?.completedRentals ?? 0 },
        {
          label: "Total earnings",
          value: formatMoney(data?.totalEarnings ?? 0),
          hint: "Paid transactions",
        },
        {
          label: "Monthly payments",
          value: monthly.reduce(
            (total, row) => total + Number(row.payments || 0),
            0,
          ),
          hint: "Recorded payment months",
        },
      ];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
          {isAdmin ? "Admin analytics" : "Owner analytics"}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/55">
          {isAdmin
            ? "Platform-wide performance from users, equipment, bookings, and payments."
            : "How your equipment is performing, from listings to paid earnings."}
        </p>
      </header>

      <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {isAdmin ? (
          <>
            <ChartCard
              title="Bookings per month"
              description="Every booking created, grouped by month."
              hasData={monthly.length > 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fee2e2" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tick={{ fontSize: 11, fill: "#78716c" }}
                    tickLine={false}
                    axisLine={{ stroke: "#fecaca" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#78716c" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelFormatter={formatMonth}
                    formatter={(value) => [`${value} bookings`, "Bookings"]}
                    cursor={{ fill: "rgba(220, 38, 38, 0.06)" }}
                  />
                  <Bar dataKey="bookings" fill="#dc2626" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Revenue per month"
              description="Paid booking totals, grouped by month."
              hasData={monthly.length > 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fee2e2" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tick={{ fontSize: 11, fill: "#78716c" }}
                    tickLine={false}
                    axisLine={{ stroke: "#fecaca" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#78716c" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelFormatter={formatMonth}
                    formatter={(value) => [formatMoney(value), "Revenue"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#991b1b"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#991b1b" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </>
        ) : (
          <>
            <ChartCard
              title="Earnings per month"
              description="Paid earnings from your equipment, grouped by month."
              hasData={monthly.length > 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fee2e2" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tick={{ fontSize: 11, fill: "#78716c" }}
                    tickLine={false}
                    axisLine={{ stroke: "#fecaca" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#78716c" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelFormatter={formatMonth}
                    formatter={(value) => [formatMoney(value), "Earnings"]}
                    cursor={{ fill: "rgba(220, 38, 38, 0.06)" }}
                  />
                  <Bar dataKey="earnings" fill="#dc2626" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Payments per month"
              description="Number of paid transactions recorded each month."
              hasData={monthly.length > 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fee2e2" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tick={{ fontSize: 11, fill: "#78716c" }}
                    tickLine={false}
                    axisLine={{ stroke: "#fecaca" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#78716c" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelFormatter={formatMonth}
                    formatter={(value) => [`${value} payments`, "Payments"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="payments"
                    stroke="#991b1b"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#991b1b" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </>
        )}
      </div>
    </div>
  );
}
