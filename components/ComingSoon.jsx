import Link from "next/link";

export default function ComingSoon({ title, description, note }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
        <span className="size-1.5 rounded-full bg-primary" />
        In progress
      </span>

      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
        {title}
      </h1>

      <p className="mt-4 max-w-lg text-sm leading-relaxed text-base-content/65 sm:text-base">
        {description}
      </p>

      {note ? (
        <p className="mt-3 max-w-md text-xs font-medium text-base-content/45">
          {note}
        </p>
      ) : null}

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
