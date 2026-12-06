"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import Logo from "@/components/ui/Logo";
import { signOut, useSession } from "@/lib/auth-client";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/equipment", label: "All Equipment" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname, href) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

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

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const dashboardActive = pathname.startsWith("/dashboard");
  const initials = getInitials(session?.user?.name);

  async function handleLogout() {
    setSigningOut(true);

    const { error } = await signOut();

    if (error) {
      setSigningOut(false);
      toast.error(error.message || "Could not log you out. Please try again.");
      return;
    }

    setOpen(false);
    toast.success("You have been logged out.");
    // Full reload clears every bit of client session state; a router push can
    // race with PrivateRoute's redirect while the session is being cleared.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-base-300/80 bg-base-100/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav
          aria-label="Main navigation"
          className="ml-8 hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-2 sm:flex">
          {isPending ? (
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="skeleton h-9 w-28 rounded-lg" />
              <span className="skeleton h-9 w-20 rounded-lg" />
            </div>
          ) : session ? (
            <>
              <Link
                href="/dashboard"
                aria-current={dashboardActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-3.5 text-sm font-semibold transition-colors ${
                  dashboardActive
                    ? "bg-primary/10 text-primary"
                    : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
                }`}
              >
                <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                  {initials}
                </span>
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="btn btn-outline btn-sm border-base-300 px-4 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
              >
                {signingOut ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                  >
                    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
                    <path d="M10 17l5-5-5-5M15 12H3" />
                  </svg>
                )}
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="btn btn-ghost btn-sm px-4 font-semibold text-base-content/80 hover:text-primary"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="btn btn-primary btn-sm px-5 font-semibold shadow-sm shadow-primary/20"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="btn btn-ghost btn-square ml-auto text-base-content sm:ml-0 lg:hidden"
        >
          {open ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="size-5"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="size-5"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-base-300 bg-base-100 lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {NAV_LINKS.map((link) => {
                const active = isActive(pathname, link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-base-content/70 hover:bg-base-200"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
                {isPending ? (
                  <>
                    <span className="skeleton h-8 rounded-lg" />
                    <span className="skeleton h-8 rounded-lg" />
                  </>
                ) : session ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setOpen(false)}
                      className="btn btn-outline btn-sm font-semibold"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={signingOut}
                      className="btn btn-primary btn-sm font-semibold"
                    >
                      {signingOut ? (
                        <span className="loading loading-spinner loading-xs" />
                      ) : (
                        "Logout"
                      )}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="btn btn-outline btn-sm font-semibold"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="btn btn-primary btn-sm font-semibold"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
