"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { formatRole } from "@/lib/display";

function AccessDenied({ role, allowed }) {
  return (
    <div className="rounded-3xl border border-base-300 bg-base-100 p-8 text-center shadow-sm shadow-base-content/5 sm:p-12">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-error/10 text-error">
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
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
      </span>
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content">
        This area is for {allowed.join(" or ")} accounts
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
        You are signed in as a {formatRole(role).toLowerCase()}. Use the
        dashboard navigation to reach the tools available to your role.
      </p>
      <Link
        href="/dashboard"
        className="btn btn-primary mt-6 font-semibold shadow-sm shadow-primary/20"
      >
        Back to overview
      </Link>
    </div>
  );
}

export default function RoleGuard({ roles, children }) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  // PrivateRoute in the dashboard layout handles signed-out visitors.
  if (!session) return null;

  const role = session.user?.role || "customer";

  if (!roles.includes(role)) {
    return <AccessDenied role={role} allowed={roles} />;
  }

  return children;
}
