import Link from "next/link";

export function LogoMark({ className = "" }) {
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-content shadow-sm shadow-primary/25 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-2.6 2-3Z" />
      </svg>
    </span>
  );
}

export default function Logo({ href = "/", className = "" }) {
  return (
    <Link
      href={href}
      aria-label="RentGear home"
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <span className="flex flex-col">
        <span className="text-xl font-extrabold leading-none tracking-tight text-base-content">
          Rent<span className="text-primary">Gear</span>
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-base-content/50">
          Equipment Rental
        </span>
      </span>
    </Link>
  );
}
