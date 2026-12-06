"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function PrivateRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || session) return;

    const redirect = encodeURIComponent(pathname || "/dashboard");
    router.replace(`/login?redirect=${redirect}`);
  }, [isPending, session, pathname, router]);

  if (isPending) {
    return (
      <div className="grid min-h-[60vh] place-items-center px-4">
        <div
          className="flex flex-col items-center gap-4"
          role="status"
          aria-live="polite"
        >
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="text-sm font-medium text-base-content/60">
            Checking your session…
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="grid min-h-[60vh] place-items-center px-4">
        <p className="text-sm font-medium text-base-content/60">
          Redirecting to login…
        </p>
      </div>
    );
  }

  return children;
}
