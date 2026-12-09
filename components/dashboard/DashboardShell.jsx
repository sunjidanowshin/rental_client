"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import DashboardIcon from "@/components/dashboard/DashboardIcon";
import { useSession } from "@/lib/auth-client";
import { formatRole, getInitials } from "@/lib/display";

export const DASHBOARD_NAV = Object.freeze({
  customer: [
    { href: "/dashboard", label: "Overview", icon: "grid" },
    { href: "/dashboard/rentals", label: "My Rentals", icon: "calendar" },
    { href: "/dashboard/favorites", label: "Favorites", icon: "heart" },
    { href: "/dashboard/profile", label: "Profile", icon: "user" },
  ],
  owner: [
    { href: "/dashboard", label: "Overview", icon: "grid" },
    { href: "/dashboard/equipment/new", label: "Add Equipment", icon: "plus" },
    { href: "/dashboard/equipment", label: "My Equipment", icon: "box" },
    {
      href: "/dashboard/rentals",
      label: "My Equipment Rental",
      icon: "calendar",
    },
    { href: "/dashboard/analytics", label: "Analytics", icon: "chart" },
    { href: "/dashboard/profile", label: "Profile", icon: "user" },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: "grid" },
    { href: "/dashboard/users", label: "All Users", icon: "users" },
    { href: "/dashboard/equipment", label: "All Equipment", icon: "box" },
    { href: "/dashboard/rentals", label: "All Rentals", icon: "calendar" },
    { href: "/dashboard/analytics", label: "Analytics", icon: "chart" },
    { href: "/dashboard/profile", label: "Profile", icon: "user" },
  ],
});

function matches(pathname, href) {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getActiveHref(pathname, items) {
  return items
    .filter((item) => matches(pathname, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

function SidebarIdentity({ user }) {
  const name = user?.name || "RentGear user";
  const role = user?.role || "customer";

  return (
    <div className="flex items-center gap-3 border-b border-base-300 p-4">
      {user?.image ? (
        <Image
          src={user.image}
          alt={`${name}'s profile photo`}
          width={44}
          height={44}
          unoptimized
          className="size-11 rounded-xl object-cover ring-2 ring-primary/10"
        />
      ) : (
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-sm font-extrabold text-primary">
          {getInitials(name)}
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-base-content">{name}</p>
        <span className="mt-0.5 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
          {formatRole(role)}
        </span>
      </div>
    </div>
  );
}

function SidebarLinks({ items, pathname, onNavigate }) {
  const activeHref = getActiveHref(pathname, items);

  return (
    <nav aria-label="Dashboard navigation" className="flex flex-col gap-1 p-3">
      {items.map((item) => {
        const active = item.href === activeHref;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-primary text-primary-content shadow-sm shadow-primary/20"
                : "text-base-content/65 hover:bg-base-200 hover:text-base-content"
            }`}
          >
            <DashboardIcon name={item.icon} className="size-[18px] shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}

      <Link
        href="/"
        onClick={onNavigate}
        className="mt-2 flex items-center gap-3 rounded-xl border border-base-300 px-3 py-2.5 text-sm font-semibold text-base-content/60 transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
      >
        <DashboardIcon name="home" className="size-[18px] shrink-0" />
        Back to site
      </Link>
    </nav>
  );
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user;
  const role = user?.role || "customer";
  const items = DASHBOARD_NAV[role] || DASHBOARD_NAV.customer;

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-base-200/40">
      <div className="border-b border-base-300 bg-base-100 lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
              {formatRole(role)} dashboard
            </p>
            <p className="truncate text-sm font-bold text-base-content">
              {user?.name || "RentGear"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls="dashboard-mobile-nav"
            className="btn btn-outline btn-sm border-base-300 font-semibold text-base-content"
          >
            <DashboardIcon
              name={mobileOpen ? "close" : "menu"}
              className="size-4"
            />
            Menu
          </button>
        </div>

        {mobileOpen ? (
          <div
            id="dashboard-mobile-nav"
            className="border-t border-base-300 bg-base-100"
          >
            <SidebarLinks
              items={items}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        ) : null}
      </div>

      <div className="mx-auto flex w-full max-w-[1600px]">
        <aside className="sticky top-20 hidden h-[calc(100vh-5rem)] w-64 shrink-0 overflow-y-auto border-r border-base-300 bg-base-100 lg:block">
          <SidebarIdentity user={user} />
          <SidebarLinks items={items} pathname={pathname} />
        </aside>

        <div className="min-w-0 flex-1">
          <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
