"use client";

import { useEffect, useMemo, useState } from "react";
import EquipmentCard from "@/components/equipment/EquipmentCard";
import { fetchEquipment } from "@/lib/api";
import {
  AVAILABILITY_OPTIONS,
  EQUIPMENT_CATEGORIES,
  RENTAL_TYPES,
  SORT_OPTIONS,
} from "@/lib/equipment";

const EMPTY_FILTERS = {
  search: "",
  category: "",
  rentalType: "",
  minPrice: "",
  maxPrice: "",
  availability: "",
  sort: "recent",
};

const FIELD_CLASSES =
  "h-11 w-full rounded-xl border border-base-300 bg-base-100 px-3 text-sm text-base-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

function FilterLabel({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-base-content/50"
    >
      {children}
    </label>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className="size-4"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </svg>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-base-300 bg-base-100">
      <div className="skeleton aspect-[4/3] w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-7 w-24" />
        <div className="skeleton h-10 w-full" />
      </div>
    </div>
  );
}

export default function EquipmentBrowser({ initialFilters = EMPTY_FILTERS }) {
  const [searchInput, setSearchInput] = useState(initialFilters.search || "");
  const [filters, setFilters] = useState({
    ...EMPTY_FILTERS,
    ...initialFilters,
    search: initialFilters.search || "",
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const {
    search,
    category,
    rentalType,
    minPrice,
    maxPrice,
    availability,
    sort,
  } = filters;

  const priceRangeError =
    minPrice !== "" &&
    maxPrice !== "" &&
    Number(minPrice) > Number(maxPrice)
      ? "Minimum price cannot be greater than maximum price."
      : "";

  useEffect(() => {
    const nextSearch = searchInput.trim();

    if (nextSearch === search) {
      return undefined;
    }

    const timeout = setTimeout(() => {
      setError("");
      setLoading(true);
      setFilters((current) => ({ ...current, search: nextSearch }));
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchInput, search]);

  useEffect(() => {
    if (priceRangeError) {
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    fetchEquipment(
      { search, category, rentalType, minPrice, maxPrice, availability, sort },
      { signal: controller.signal },
    )
      .then((data) => {
        if (!active) return;
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((requestError) => {
        if (!active || requestError.name === "AbortError") return;
        setError(
          requestError.message ||
            "Could not load equipment. Please check the API and try again.",
        );
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    search,
    category,
    rentalType,
    minPrice,
    maxPrice,
    availability,
    sort,
    priceRangeError,
    retryKey,
  ]);

  const activeFilterCount = useMemo(() => {
    return [
      filters.search,
      filters.category,
      filters.rentalType,
      filters.minPrice,
      filters.maxPrice,
      filters.availability,
      filters.sort !== "recent" ? filters.sort : "",
    ].filter(Boolean).length;
  }, [filters]);

  function updateFilter(key, value) {
    setError("");
    setLoading(true);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    setFilters((current) => ({ ...current, search: searchInput.trim() }));
  }

  function clearFilters() {
    setSearchInput("");
    setError("");
    setLoading(true);
    setFilters({ ...EMPTY_FILTERS });
  }

  const visibleError = priceRangeError || error;
  const visibleLoading = loading && !priceRangeError;
  const showInitialLoading = visibleLoading && items.length === 0;
  const isEmpty = !visibleLoading && !visibleError && items.length === 0;

  return (
    <div>
      <div className="rounded-3xl border border-base-300 bg-base-100 p-4 shadow-sm shadow-base-content/5 sm:p-5">
        <form onSubmit={handleSearchSubmit} className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40">
            <SearchIcon />
          </span>
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name or location…"
            aria-label="Search equipment by name or location"
            className="h-12 w-full rounded-xl border border-base-300 bg-base-200/40 pl-10 pr-28 text-sm text-base-content outline-none transition placeholder:text-base-content/35 focus:border-primary focus:bg-base-100 focus:ring-2 focus:ring-primary/15"
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm absolute right-1.5 top-1/2 h-9 -translate-y-1/2 px-4 font-semibold"
          >
            Search
          </button>
        </form>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <FilterLabel htmlFor="category-filter">Category</FilterLabel>
            <select
              id="category-filter"
              value={filters.category}
              onChange={(event) => updateFilter("category", event.target.value)}
              className={`select select-bordered ${FIELD_CLASSES}`}
            >
              <option value="">All categories</option>
              {EQUIPMENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FilterLabel htmlFor="rental-type-filter">Rental type</FilterLabel>
            <select
              id="rental-type-filter"
              value={filters.rentalType}
              onChange={(event) => updateFilter("rentalType", event.target.value)}
              className={`select select-bordered ${FIELD_CLASSES}`}
            >
              <option value="">Any rental type</option>
              {RENTAL_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FilterLabel htmlFor="availability-filter">Availability</FilterLabel>
            <select
              id="availability-filter"
              value={filters.availability}
              onChange={(event) =>
                updateFilter("availability", event.target.value)
              }
              className={`select select-bordered ${FIELD_CLASSES}`}
            >
              {AVAILABILITY_OPTIONS.map((option) => (
                <option key={option.value || "any"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FilterLabel>Price range (USD)</FilterLabel>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                placeholder="Min"
                aria-label="Minimum rental price"
                value={filters.minPrice}
                onChange={(event) => updateFilter("minPrice", event.target.value)}
                className={FIELD_CLASSES}
              />
              <input
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                placeholder="Max"
                aria-label="Maximum rental price"
                value={filters.maxPrice}
                onChange={(event) => updateFilter("maxPrice", event.target.value)}
                className={FIELD_CLASSES}
              />
            </div>
            {priceRangeError ? (
              <p className="mt-1.5 text-xs font-medium text-error">
                Minimum cannot exceed maximum.
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-4">
          <p className="text-xs font-medium text-base-content/50">
            {activeFilterCount > 0
              ? `${activeFilterCount} filter${activeFilterCount === 1 ? "" : "s"} active`
              : "Showing every approved item"}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            disabled={activeFilterCount === 0 && !searchInput}
            className="btn btn-ghost btn-sm px-3 text-xs font-semibold text-base-content/60 hover:text-primary disabled:opacity-40"
          >
            Clear filters
          </button>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div aria-live="polite">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Catalogue
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
            {showInitialLoading
              ? "Finding equipment…"
              : `${items.length} item${items.length === 1 ? "" : "s"} found`}
            {visibleLoading && !showInitialLoading ? (
              <span className="ml-2 inline-flex align-middle">
                <span className="loading loading-spinner loading-xs text-primary" />
              </span>
            ) : null}
          </h2>
        </div>

        <div className="w-full sm:w-56">
          <FilterLabel htmlFor="sort-filter">Sort by</FilterLabel>
          <select
            id="sort-filter"
            value={filters.sort}
            onChange={(event) => updateFilter("sort", event.target.value)}
            className={`select select-bordered ${FIELD_CLASSES}`}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visibleError ? (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-error/20 bg-error/5 px-5 py-6 text-center"
        >
          <p className="text-sm font-semibold text-error">
            We could not load the equipment.
          </p>
          <p className="mt-1 text-sm text-base-content/60">{visibleError}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setLoading(true);
              setRetryKey((value) => value + 1);
            }}
            className="btn btn-outline btn-sm mt-4 border-base-300 font-semibold hover:border-primary hover:text-primary"
          >
            Try again
          </button>
        </div>
      ) : null}

      {showInitialLoading ? (
        <div className="mt-7 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : null}

      {!visibleError && !showInitialLoading && items.length > 0 ? (
        <div
          className={`mt-7 grid auto-rows-fr gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
            visibleLoading ? "opacity-60" : "opacity-100"
          }`}
        >
          {items.map((item, index) => (
            <EquipmentCard key={item.id} item={item} index={index} />
          ))}
        </div>
      ) : null}

      {isEmpty ? (
        <div className="mt-7 rounded-3xl border border-dashed border-base-300 bg-base-200/40 px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-base-100 text-base-content/40 shadow-sm">
            <SearchIcon />
          </span>
          <h3 className="mt-5 text-lg font-bold text-base-content">
            No equipment matches those filters
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/55">
            Try a different location or category, widen the price range, or clear
            the filters to see everything.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="btn btn-primary btn-sm mt-6 font-semibold"
          >
            Clear filters
          </button>
        </div>
      ) : null}
    </div>
  );
}
