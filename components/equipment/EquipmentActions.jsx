"use client";

import { useSession } from "@/lib/auth-client";
import BookingModal from "@/components/equipment/BookingModal";
import FavoriteButton from "@/components/equipment/FavoriteButton";

export default function EquipmentActions({ item }) {
  const { data: session, isPending } = useSession();
  const role = session?.user?.role || "customer";

  if (isPending) {
    return (
      <div className="mt-6 space-y-3" aria-hidden="true">
        <div className="skeleton h-12 w-full rounded-xl" />
        <div className="skeleton h-12 w-full rounded-xl" />
      </div>
    );
  }

  if (role !== "customer") {
    return (
      <div className="mt-6 rounded-2xl border border-base-300 bg-base-200/60 p-4 text-sm leading-relaxed text-base-content/60">
        Favorites and bookings are available to customer accounts. You are
        signed in as {role}.
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      <BookingModal item={item} />
      <FavoriteButton equipmentId={item.id} />
    </div>
  );
}
