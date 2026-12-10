"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { formatDateTime, formatRole, getInitials } from "@/lib/display";
import { fetchUsers, updateUserRole } from "@/lib/users";

const ROLE_OPTIONS = ["customer", "owner", "admin"];

const ROLE_BADGES = {
  customer: "bg-primary/10 text-primary",
  owner: "bg-warning/10 text-warning",
  admin: "bg-neutral text-neutral-content",
};

export default function UsersTable() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const [users, setUsers] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await fetchUsers();
        if (!cancelled) setUsers(Array.isArray(result) ? result : []);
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
  }, [retryKey]);

  async function handleSave(user) {
    const role = drafts[user.id] ?? user.role;

    if (role === user.role || savingId) return;

    setSavingId(user.id);

    try {
      const updated = await updateUserRole(user.id, role);
      setUsers((previous) =>
        previous.map((entry) =>
          entry.id === user.id ? { ...entry, ...(updated || {}), role } : entry,
        ),
      );
      setDrafts((previous) => {
        const next = { ...previous };
        delete next[user.id];
        return next;
      });
      toast.success("Role updated", {
        description: `${user.name} is now ${formatRole(role).toLowerCase()}.`,
      });
    } catch (saveError) {
      toast.error("Could not update the role", {
        description: saveError.message,
      });
    } finally {
      setSavingId("");
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
          All users
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/55">
          Every registered account. Promote customers to owners, or grant admin
          access when needed.
        </p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm shadow-base-content/5">
        <div className="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3.5 sm:px-5">
          <p className="text-sm font-semibold text-base-content">
            {loading
              ? "Loading users…"
              : `${users.length} user${users.length === 1 ? "" : "s"}`}
          </p>
          <span className="text-[10px] font-bold uppercase tracking-wide text-base-content/40">
            Customer · Owner · Admin
          </span>
        </div>

        {error ? (
          <div className="p-5">
            <div className="rounded-xl border border-error/20 bg-error/5 p-4">
              <p className="text-sm font-semibold text-base-content">
                We could not load the users.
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
            <table className="table w-full min-w-[820px]">
              <thead>
                <tr className="border-base-300 text-[10px] uppercase tracking-wider text-base-content/45">
                  <th className="bg-base-200/50 font-bold">Name</th>
                  <th className="bg-base-200/50 font-bold">Email</th>
                  <th className="bg-base-200/50 font-bold">Role</th>
                  <th className="bg-base-200/50 font-bold">Registered</th>
                  <th className="bg-base-200/50 font-bold text-right">
                    Change role
                  </th>
                </tr>
              </thead>

              {loading ? (
                <tbody>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index} className="border-base-200 last:border-0">
                      {Array.from({ length: 5 }).map((__, columnIndex) => (
                        <td key={columnIndex} className="px-4 py-4">
                          <span className="skeleton block h-4 w-full max-w-[8rem]" />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ) : users.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={5}>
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
                            <circle cx="9" cy="8" r="3.5" />
                            <path d="M2 21a7 7 0 0 1 14 0" />
                            <path d="M17 5.2a3.5 3.5 0 0 1 0 6.6M18 15a6 6 0 0 1 4 6" />
                          </svg>
                        </span>
                        <p className="mt-3 text-sm font-bold text-base-content">
                          No users to show
                        </p>
                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-base-content/50">
                          Registered accounts will appear here automatically.
                        </p>
                      </div>
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  {users.map((user) => {
                    const draft = drafts[user.id] ?? user.role;
                    const isSelf = user.id === currentUserId;

                    return (
                      <tr
                        key={user.id}
                        className="border-base-200 transition-colors hover:bg-base-200/40"
                      >
                        <td>
                          <div className="flex items-center gap-3">
                            {user.photo || user.image ? (
                              <Image
                                src={user.photo || user.image}
                                alt={user.name}
                                width={40}
                                height={40}
                                unoptimized
                                className="size-10 shrink-0 rounded-xl object-cover"
                              />
                            ) : (
                              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-xs font-extrabold text-primary">
                                {getInitials(user.name)}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="max-w-[14rem] truncate text-sm font-bold text-base-content">
                                {user.name || "—"}
                              </p>
                              {isSelf ? (
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-base-content/40">
                                  You
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="max-w-[16rem] truncate text-sm text-base-content/65">
                          {user.email}
                        </td>
                        <td>
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                              ROLE_BADGES[user.role] || ROLE_BADGES.customer
                            }`}
                          >
                            {formatRole(user.role)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap text-xs text-base-content/55">
                          {formatDateTime(user.createdAt)}
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-2">
                            <select
                              aria-label={`Role for ${user.name}`}
                              value={draft}
                              onChange={(event) =>
                                setDrafts((previous) => ({
                                  ...previous,
                                  [user.id]: event.target.value,
                                }))
                              }
                              disabled={isSelf || Boolean(savingId)}
                              className="h-9 rounded-lg border border-base-300 bg-base-100 px-2 text-xs font-semibold text-base-content outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-base-200/60 disabled:text-base-content/45"
                            >
                              {ROLE_OPTIONS.map((role) => (
                                <option key={role} value={role}>
                                  {formatRole(role)}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleSave(user)}
                              disabled={
                                isSelf ||
                                draft === user.role ||
                                Boolean(savingId)
                              }
                              className="btn btn-primary btn-xs font-bold"
                            >
                              {savingId === user.id ? (
                                <span className="loading loading-spinner loading-xs" />
                              ) : (
                                "Save"
                              )}
                            </button>
                          </div>
                          {isSelf ? (
                            <p className="mt-1 text-right text-[10px] text-base-content/40">
                              You cannot change your own role
                            </p>
                          ) : null}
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
