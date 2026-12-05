export default function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4">
      <div className="flex flex-col items-center gap-4" role="status">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-sm font-medium text-base-content/60">
          Loading RentGear…
        </p>
        <span className="sr-only">Loading</span>
      </div>
    </div>
  );
}
