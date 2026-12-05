import Link from "next/link";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
        404 — Page not found
      </span>

      <p className="mt-6 text-7xl font-extrabold tracking-tight text-primary sm:text-8xl">
        404
      </p>

      <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
        This page took a different route
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-base-content/65 sm:text-base">
        The page you are looking for does not exist or may have been moved. Head
        back home and keep browsing the gear.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn btn-primary px-6 font-semibold">
          Back to home
        </Link>
        <Link
          href="/equipment"
          className="btn btn-outline border-base-300 px-6 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
        >
          Browse equipment
        </Link>
      </div>
    </div>
  );
}
