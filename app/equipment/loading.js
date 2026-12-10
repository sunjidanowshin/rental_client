export default function EquipmentLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-3xl border border-base-300 bg-base-100"
          >
            <span className="skeleton block aspect-[4/3] w-full" />
            <div className="space-y-3 p-5">
              <span className="skeleton block h-3 w-24" />
              <span className="skeleton block h-5 w-3/4" />
              <span className="skeleton block h-4 w-1/2" />
              <span className="skeleton block h-10 w-full rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
