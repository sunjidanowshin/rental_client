"use client";

import Image from "next/image";
import Link from "next/link";
import FavoritesSection from "@/components/dashboard/FavoritesSection";
import { useSession } from "@/lib/auth-client";

const ROLE_STYLES = {
  customer: "bg-primary/10 text-primary",
  owner: "bg-warning/10 text-warning",
  admin: "bg-neutral text-neutral-content",
};

const UPCOMING_MODULES = [
  {
    title: "My Rentals",
    description: "Track active and past bookings, payment status, and rental dates.",
  },
  {
    title: "Profile",
    description: "Update your name, photo, phone number, and delivery address.",
  },
];

function getInitials(name) {
  const initials = (name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return initials || "U";
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;

  // The dashboard layout's PrivateRoute handles the redirect when there is no user.
  if (!user) return null;

  const firstName = user.name?.trim().split(/\s+/)[0] || "there";
  const role = user.role || "customer";
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const initials = getInitials(user.name);
  const memberSince = user.createdAt
    ? new Intl.DateTimeFormat("en", {
        month: "long",
        year: "numeric",
      }).format(new Date(user.createdAt))
    : "—";

  return (
    <>
      <section className="border-b border-base-300 bg-base-200/50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <span className="size-1.5 rounded-full bg-primary" />
            Dashboard
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60 sm:text-base">
            You are signed in and your session is secure. Customer tools will
            appear here as each feature goes live.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.6fr] lg:px-8 lg:py-14">
        <article className="h-fit rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5">
          <div className="flex items-center gap-4">
            {user.image ? (
              <Image
                src={user.image}
                alt={`${user.name}'s profile photo`}
                width={72}
                height={72}
                unoptimized
                className="size-[72px] rounded-2xl object-cover ring-2 ring-primary/10"
              />
            ) : (
              <span className="grid size-[72px] shrink-0 place-items-center rounded-2xl bg-primary/10 text-2xl font-extrabold text-primary">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-base-content">
                {user.name}
              </p>
              <p className="truncate text-sm text-base-content/55">
                {user.email}
              </p>
              <span
                className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
                  ROLE_STYLES[role] || ROLE_STYLES.customer
                }`}
              >
                {roleLabel}
              </span>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-base-300 pt-5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-base-content/50">Email</dt>
              <dd className="truncate font-medium text-base-content">
                {user.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-base-content/50">Role</dt>
              <dd className="font-medium text-base-content">{roleLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-base-content/50">Member since</dt>
              <dd className="font-medium text-base-content">{memberSince}</dd>
            </div>
          </dl>
        </article>

        <div className="space-y-6">
          {role === "customer" ? <FavoritesSection /> : null}

          <article className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-base-content">
                  Your dashboard is taking shape
                </h2>
                <p className="mt-1 text-sm text-base-content/55">
                  Authentication is connected. Here is what comes next for
                  customers.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
                <span className="size-1.5 rounded-full bg-success" />
                Auth active
              </span>
            </div>

            <ul className="mt-6 divide-y divide-base-300">
              {UPCOMING_MODULES.map((module) => (
                <li
                  key={module.title}
                  className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-semibold text-base-content">
                      {module.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-base-content/50">
                      {module.description}
                    </p>
                  </div>
                  <span className="badge badge-ghost badge-sm shrink-0 text-[10px] font-semibold uppercase tracking-wide text-base-content/45">
                    Soon
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <article className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-content sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-white/10"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight">
                  Ready to find your next rental?
                </h2>
                <p className="mt-1.5 text-sm text-white/80">
                  Browse the catalogue while the rest of your dashboard is built.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <Link
                  href="/equipment"
                  className="btn btn-sm border-0 bg-white px-4 font-semibold text-primary hover:bg-red-50"
                >
                  Browse equipment
                </Link>
                <Link
                  href="/"
                  className="btn btn-sm border border-white/40 bg-transparent px-4 font-semibold text-white hover:border-white hover:bg-white/10"
                >
                  Back home
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
