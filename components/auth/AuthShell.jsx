import Logo from "@/components/ui/Logo";

const BENEFITS = [
  "Book from verified equipment owners",
  "Rent by the day, week, or month",
  "Track every booking and payment",
];

export default function AuthShell({ title, description, children }) {
  return (
    <section className="relative overflow-hidden bg-base-200/50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_55%_at_90%_5%,rgba(220,38,38,0.10),transparent_70%),radial-gradient(45%_45%_at_5%_95%,rgba(220,38,38,0.06),transparent_70%)]"
      />

      <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch lg:px-8 lg:py-16">
        <aside className="relative hidden overflow-hidden rounded-3xl bg-primary p-10 text-primary-content lg:flex lg:flex-col">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-black/10"
          />

          <div className="relative flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-white text-primary shadow-sm">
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
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-2.6 2-3Z" />
              </svg>
            </span>
            <div>
              <p className="text-xl font-extrabold leading-none tracking-tight">
                RentGear
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/65">
                Equipment Rental
              </p>
            </div>
          </div>

          <div className="relative mt-16">
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
              Gear up.
              <br />
              Get going.
            </h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/80">
              From construction to photography, RentGear helps you find the right
              equipment without the upfront cost.
            </p>

            <ul className="mt-8 space-y-3.5">
              {BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-center gap-3 text-sm font-medium text-white/90"
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-3"
                    >
                      <path d="m5 12.5 4.5 4.5L19 7" />
                    </svg>
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <p className="relative mt-auto pt-12 text-xs leading-relaxed text-white/55">
            Trusted equipment. Transparent pricing. Secure checkout.
          </p>
        </aside>

        <div className="mx-auto w-full max-w-lg lg:max-w-none lg:pl-4">
          <div className="mb-6 flex justify-center lg:hidden">
            <Logo />
          </div>

          <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xl shadow-base-content/5 sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-base-content/60">
              {description}
            </p>

            <div className="mt-7">{children}</div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-base-content/45">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="size-4 text-primary"
            >
              <rect x="5" y="10" width="14" height="10" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
            Secure authentication powered by BetterAuth
          </div>
        </div>
      </div>
    </section>
  );
}
