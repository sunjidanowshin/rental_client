export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-base-300 bg-base-100 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="skeleton size-14 rounded-2xl" />
            <div className="space-y-2">
              <span className="skeleton block h-3 w-28" />
              <span className="skeleton block h-7 w-56" />
              <span className="skeleton block h-3 w-40" />
            </div>
          </div>
          <div className="flex gap-2">
            <span className="skeleton h-9 w-24 rounded-lg" />
            <span className="skeleton h-9 w-32 rounded-lg" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-base-300 bg-base-100 p-5"
          >
            <span className="skeleton block h-3 w-24" />
            <span className="skeleton mt-4 block h-8 w-20" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <span key={index} className="skeleton block h-32 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
