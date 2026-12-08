export const EQUIPMENT_CATEGORIES = Object.freeze([
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
]);

export const RENTAL_TYPES = Object.freeze([
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
]);

export const SORT_OPTIONS = Object.freeze([
  { value: "recent", label: "Recently added" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
]);

export const AVAILABILITY_OPTIONS = Object.freeze([
  { value: "", label: "Any availability" },
  { value: "true", label: "Available now" },
  { value: "false", label: "Currently unavailable" },
]);

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatPrice(value) {
  const price = Number(value);

  return Number.isFinite(price) ? priceFormatter.format(price) : "—";
}

export function formatRentalType(value) {
  const rentalType = RENTAL_TYPES.find((type) => type.value === value);

  return rentalType ? rentalType.label : value;
}

export function getCategoryImage(category) {
  const images = {
    "Construction Equipment":
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80",
    "Photography Equipment":
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    "Vehicles & Transportation":
      "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80",
    "Agriculture Equipment":
      "https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=900&q=80",
    Electronics:
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=80",
    "Event Equipment":
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
  };

  return images[category] || images["Construction Equipment"];
}
