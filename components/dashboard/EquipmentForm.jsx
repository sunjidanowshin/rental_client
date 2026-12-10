"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createEquipment, updateEquipment } from "@/lib/equipment-api";
import { EQUIPMENT_CATEGORIES, RENTAL_TYPES } from "@/lib/equipment";
import { uploadImageToImgbb } from "@/lib/imgbb";
import { isValidHttpUrl } from "@/lib/validation";

const INPUT_CLASSES =
  "h-11 w-full rounded-xl border border-base-300 bg-base-100 px-3 text-sm text-base-content outline-none transition placeholder:text-base-content/35 focus:border-primary focus:ring-2 focus:ring-primary/15";

const EMPTY_FORM = {
  name: "",
  description: "",
  category: EQUIPMENT_CATEGORIES[0],
  location: "",
  rentalPrice: "",
  rentalType: "daily",
  availableQuantity: "1",
  condition: "Good",
  brand: "",
  model: "",
  image: "",
  terms: "",
};

function toForm(item) {
  if (!item) return EMPTY_FORM;

  return {
    name: item.name || "",
    description: item.description || "",
    category: item.category || EQUIPMENT_CATEGORIES[0],
    location: item.location || "",
    rentalPrice:
      item.rentalPrice === undefined || item.rentalPrice === null
        ? ""
        : String(item.rentalPrice),
    rentalType: item.rentalType || "daily",
    availableQuantity:
      item.availableQuantity === undefined || item.availableQuantity === null
        ? "1"
        : String(item.availableQuantity),
    condition: item.condition || "Good",
    brand: item.brand || "",
    model: item.model || "",
    image: item.image || "",
    terms: item.terms || "",
  };
}

function Field({ id, label, error, hint, children, className = "" }) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-base-content/50"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-error">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-base-content/45">{hint}</p>
      ) : null}
    </div>
  );
}

function validate(form) {
  const errors = {};
  const price = Number(form.rentalPrice);
  const quantity = Number(form.availableQuantity);

  if (form.name.trim().length < 2 || form.name.trim().length > 120) {
    errors.name = "Enter a name between 2 and 120 characters.";
  }

  if (
    form.description.trim().length < 10 ||
    form.description.trim().length > 2000
  ) {
    errors.description = "Describe the equipment in 10–2000 characters.";
  }

  if (!EQUIPMENT_CATEGORIES.includes(form.category)) {
    errors.category = "Choose a category.";
  }

  if (form.location.trim().length < 2 || form.location.trim().length > 120) {
    errors.location = "Enter a location between 2 and 120 characters.";
  }

  if (!Number.isFinite(price) || price <= 0) {
    errors.rentalPrice = "Enter a rental price greater than 0.";
  }

  if (!RENTAL_TYPES.some((type) => type.value === form.rentalType)) {
    errors.rentalType = "Choose a rental type.";
  }

  if (!Number.isInteger(quantity) || quantity < 0) {
    errors.availableQuantity = "Enter a whole quantity of 0 or more.";
  }

  if (!form.condition.trim() || form.condition.trim().length > 50) {
    errors.condition = "Enter a condition up to 50 characters.";
  }

  if (form.brand.trim().length > 80) {
    errors.brand = "Brand cannot be longer than 80 characters.";
  }

  if (form.model.trim().length > 80) {
    errors.model = "Model cannot be longer than 80 characters.";
  }

  if (!form.image.trim()) {
    errors.image = "Upload an image or paste an image URL.";
  } else if (!isValidHttpUrl(form.image.trim())) {
    errors.image = "Enter a valid image URL starting with http or https.";
  }

  if (form.terms.trim().length < 5 || form.terms.trim().length > 2000) {
    errors.terms = "Add rental terms between 5 and 2000 characters.";
  }

  return errors;
}

export default function EquipmentForm({ mode = "create", item = null }) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const [form, setForm] = useState(() => toForm(item));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  async function handleImageUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || uploading) return;

    setUploading(true);

    try {
      const url = await uploadImageToImgbb(file);
      updateField("image", url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error("Could not upload the image", {
        description: error.message,
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) return;

    const nextErrors = validate(form);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      location: form.location.trim(),
      rentalPrice: Number(form.rentalPrice),
      rentalType: form.rentalType,
      availableQuantity: Number(form.availableQuantity),
      condition: form.condition.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      image: form.image.trim(),
      terms: form.terms.trim(),
    };

    try {
      const saved = isEdit
        ? await updateEquipment(item.id, payload)
        : await createEquipment(payload);

      toast.success(isEdit ? "Equipment updated" : "Equipment submitted", {
        description: isEdit
          ? saved?.name
          : `${saved?.name} is now pending admin approval.`,
      });

      router.push("/dashboard/equipment");
      router.refresh();
    } catch (error) {
      toast.error(
        isEdit ? "Could not update the equipment" : "Could not add the equipment",
        { description: error.message },
      );
      setSubmitting(false);
    }
  }

  const preview = form.image.trim();
  const showPreview = Boolean(preview) && isValidHttpUrl(preview);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
            {isEdit ? "Update equipment" : "Add equipment"}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/55">
            {isEdit
              ? "Edit the listing details. Status changes are handled by an admin."
              : "List your gear for rent. New equipment stays pending until an admin approves it."}
          </p>
        </div>
        {!isEdit ? (
          <span className="inline-flex rounded-full bg-warning/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-warning">
            Status: pending
          </span>
        ) : null}
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5 sm:p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-base-content/45">
              Equipment details
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                id="equipment-name"
                label="Equipment name"
                error={errors.name}
                className="sm:col-span-2"
              >
                <input
                  id="equipment-name"
                  type="text"
                  maxLength={120}
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="CAT 320 Hydraulic Excavator"
                  className={INPUT_CLASSES}
                  required
                />
              </Field>

              <Field
                id="equipment-description"
                label="Description"
                error={errors.description}
                hint={`${form.description.length}/2000 characters`}
                className="sm:col-span-2"
              >
                <textarea
                  id="equipment-description"
                  rows={4}
                  maxLength={2000}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="What the equipment is, what it is best for, and anything a renter should know."
                  className={`${INPUT_CLASSES} h-auto resize-y py-2.5`}
                  required
                />
              </Field>

              <Field
                id="equipment-category"
                label="Category"
                error={errors.category}
              >
                <select
                  id="equipment-category"
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  className={INPUT_CLASSES}
                  required
                >
                  {EQUIPMENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id="equipment-location"
                label="Location"
                error={errors.location}
              >
                <input
                  id="equipment-location"
                  type="text"
                  maxLength={120}
                  value={form.location}
                  onChange={(event) =>
                    updateField("location", event.target.value)
                  }
                  placeholder="Austin, TX"
                  className={INPUT_CLASSES}
                  required
                />
              </Field>

              <Field
                id="equipment-price"
                label="Rental price (USD)"
                error={errors.rentalPrice}
              >
                <input
                  id="equipment-price"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  value={form.rentalPrice}
                  onChange={(event) =>
                    updateField("rentalPrice", event.target.value)
                  }
                  placeholder="250"
                  className={INPUT_CLASSES}
                  required
                />
              </Field>

              <Field
                id="equipment-rental-type"
                label="Rental type"
                error={errors.rentalType}
              >
                <select
                  id="equipment-rental-type"
                  value={form.rentalType}
                  onChange={(event) =>
                    updateField("rentalType", event.target.value)
                  }
                  className={INPUT_CLASSES}
                  required
                >
                  {RENTAL_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id="equipment-quantity"
                label="Available quantity"
                error={errors.availableQuantity}
              >
                <input
                  id="equipment-quantity"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={form.availableQuantity}
                  onChange={(event) =>
                    updateField("availableQuantity", event.target.value)
                  }
                  className={INPUT_CLASSES}
                  required
                />
              </Field>

              <Field
                id="equipment-condition"
                label="Condition"
                error={errors.condition}
              >
                <input
                  id="equipment-condition"
                  type="text"
                  maxLength={50}
                  value={form.condition}
                  onChange={(event) =>
                    updateField("condition", event.target.value)
                  }
                  placeholder="Excellent"
                  className={INPUT_CLASSES}
                  required
                />
              </Field>

              <Field id="equipment-brand" label="Brand" error={errors.brand}>
                <input
                  id="equipment-brand"
                  type="text"
                  maxLength={80}
                  value={form.brand}
                  onChange={(event) => updateField("brand", event.target.value)}
                  placeholder="Caterpillar"
                  className={INPUT_CLASSES}
                />
              </Field>

              <Field id="equipment-model" label="Model" error={errors.model}>
                <input
                  id="equipment-model"
                  type="text"
                  maxLength={80}
                  value={form.model}
                  onChange={(event) => updateField("model", event.target.value)}
                  placeholder="320"
                  className={INPUT_CLASSES}
                />
              </Field>

              <Field
                id="equipment-terms"
                label="Rental terms & conditions"
                error={errors.terms}
                hint={`${form.terms.length}/2000 characters`}
                className="sm:col-span-2"
              >
                <textarea
                  id="equipment-terms"
                  rows={4}
                  maxLength={2000}
                  value={form.terms}
                  onChange={(event) => updateField("terms", event.target.value)}
                  placeholder="Insurance, fuel, delivery, cleaning, and return requirements."
                  className={`${INPUT_CLASSES} h-auto resize-y py-2.5`}
                  required
                />
              </Field>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-base-content/45">
              Equipment image
            </h2>

            <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-xl border border-base-300 bg-base-200">
              {showPreview ? (
                <Image
                  src={preview}
                  alt="Equipment preview"
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 30vw"
                  className="object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center px-4 text-center text-xs text-base-content/40">
                  Upload a photo or paste an image URL to preview it here.
                </div>
              )}
            </div>

            <label className="btn btn-outline mt-4 w-full border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary">
              {uploading ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Uploading…
                </>
              ) : (
                "Upload with imgbb"
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <div className="mt-4">
              <Field
                id="equipment-image"
                label="Image URL"
                error={errors.image}
              >
                <input
                  id="equipment-image"
                  type="url"
                  value={form.image}
                  onChange={(event) => updateField("image", event.target.value)}
                  placeholder="https://example.com/equipment.jpg"
                  className={INPUT_CLASSES}
                  required
                />
              </Field>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-base-content/45">
              Image uploads use imgbb through the public
              <code className="mx-1 rounded bg-base-200 px-1 py-0.5 text-[10px]">
                NEXT_PUBLIC_IMGBB_API_KEY
              </code>
              environment variable.
            </p>
          </section>
        </aside>
      </div>

      <div className="flex flex-col-reverse gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm shadow-base-content/5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/dashboard/equipment")}
          disabled={submitting}
          className="btn btn-outline border-base-300 font-semibold text-base-content/70 hover:border-base-content/30 hover:bg-base-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || uploading}
          className="btn btn-primary font-semibold shadow-sm shadow-primary/20"
        >
          {submitting ? (
            <>
              <span className="loading loading-spinner loading-xs" />
              Saving…
            </>
          ) : isEdit ? (
            "Save changes"
          ) : (
            "Add equipment"
          )}
        </button>
      </div>
    </form>
  );
}
