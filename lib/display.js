export const ROLE_LABELS = Object.freeze({
  customer: "Customer",
  owner: "Owner",
  admin: "Admin",
});

export function getInitials(name) {
  const initials = (name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return initials || "U";
}

export function formatRole(role) {
  return ROLE_LABELS[role] || ROLE_LABELS.customer;
}

export function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatMonth(value) {
  if (!value) return "—";

  const [year, month] = String(value).split("-");

  if (!year || !month) return String(value);

  const date = new Date(Number(year), Number(month) - 1, 1);

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
}

const STATUS_CLASSES = {
  pending: "bg-warning/10 text-warning",
  confirmed: "bg-info/10 text-info",
  active: "bg-primary/10 text-primary",
  completed: "bg-success/10 text-success",
  cancelled: "bg-base-content/10 text-base-content/60",
  paid: "bg-success/10 text-success",
  failed: "bg-error/10 text-error",
  refunded: "bg-base-content/10 text-base-content/60",
  approved: "bg-success/10 text-success",
  rejected: "bg-error/10 text-error",
};

export function statusBadgeClasses(status) {
  return STATUS_CLASSES[status] || "bg-base-content/10 text-base-content/60";
}

export function titleCase(value) {
  if (!value) return "—";
  const text = String(value).replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
