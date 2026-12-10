"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { getInitials } from "@/lib/display";
import { uploadImageToImgbb } from "@/lib/imgbb";
import { fetchProfile, updateProfile } from "@/lib/users";
import { isValidHttpUrl } from "@/lib/validation";

const INPUT_CLASSES =
  "h-11 w-full rounded-xl border border-base-300 bg-base-100 px-3 text-sm text-base-content outline-none transition placeholder:text-base-content/35 focus:border-primary focus:ring-2 focus:ring-primary/15";

const EMPTY_FORM = {
  name: "",
  photo: "",
  phone: "",
  address: "",
};

function Field({ id, label, error, hint, children }) {
  return (
    <div>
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

export default function ProfileForm() {
  const router = useRouter();
  const { data: session, refetch } = useSession();

  const [form, setForm] = useState(EMPTY_FORM);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError("");

      try {
        const profile = await fetchProfile();
        if (cancelled) return;

        setEmail(profile?.email || "");
        setForm({
          name: profile?.name || "",
          photo: profile?.photo || profile?.image || "",
          phone: profile?.phone || "",
          address: profile?.address || "",
        });
      } catch (error) {
        if (!cancelled) setLoadError(error.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  async function handlePhotoUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || uploading) return;

    setUploading(true);

    try {
      const url = await uploadImageToImgbb(file);
      updateField("photo", url);
      toast.success("Photo uploaded");
    } catch (error) {
      toast.error("Could not upload the photo", {
        description: error.message,
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    const nextErrors = {};
    const name = form.name.trim();
    const photo = form.photo.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();

    if (name.length < 2) {
      nextErrors.name = "Enter your full name (at least 2 characters).";
    }

    if (photo && !isValidHttpUrl(photo)) {
      nextErrors.photo = "Enter a valid image URL starting with http or https.";
    }

    if (phone.length > 30) {
      nextErrors.phone = "Phone number cannot be longer than 30 characters.";
    }

    if (address.length > 500) {
      nextErrors.address = "Address cannot be longer than 500 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);

    try {
      const updated = await updateProfile({ name, photo, phone, address });

      setForm({
        name: updated?.name || name,
        photo: updated?.photo || updated?.image || "",
        phone: updated?.phone ?? phone,
        address: updated?.address ?? address,
      });

      if (typeof refetch === "function") {
        await refetch();
      }

      router.refresh();
      toast.success("Profile updated");
    } catch (error) {
      toast.error("Could not update your profile", {
        description: error.message,
      });
    } finally {
      setSaving(false);
    }
  }

  const preview = form.photo.trim();
  const showPreview = Boolean(preview) && isValidHttpUrl(preview);

  if (loading) {
    return (
      <div className="space-y-5">
        <span className="skeleton block h-8 w-48" />
        <div className="rounded-2xl border border-base-300 bg-base-100 p-6">
          <div className="flex items-center gap-4">
            <span className="skeleton size-16 rounded-2xl" />
            <div className="space-y-2">
              <span className="skeleton block h-4 w-36" />
              <span className="skeleton block h-3 w-24" />
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <span key={index} className="skeleton block h-11 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-error/20 bg-error/5 p-5">
        <p className="font-semibold text-base-content">
          We could not load your profile.
        </p>
        <p className="mt-1 text-sm text-base-content/60">{loadError}</p>
        <button
          type="button"
          onClick={() => setRetryKey((key) => key + 1)}
          className="btn btn-outline btn-sm mt-3 border-base-300 font-semibold"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
          Profile
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/55">
          Update the details customers and owners see when they rent with you.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm shadow-base-content/5 sm:p-6"
      >
        <div className="flex flex-col gap-4 border-b border-base-300 pb-6 sm:flex-row sm:items-center">
          {showPreview ? (
            <Image
              src={preview}
              alt="Profile photo preview"
              width={72}
              height={72}
              unoptimized
              className="size-16 rounded-2xl object-cover ring-2 ring-primary/10"
            />
          ) : (
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary/10 text-xl font-extrabold text-primary">
              {getInitials(form.name || session?.user?.name)}
            </span>
          )}

          <div className="flex flex-wrap gap-2">
            <label className="btn btn-outline btn-sm border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary">
              {uploading ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Uploading…
                </>
              ) : (
                "Upload photo"
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
            {form.photo ? (
              <button
                type="button"
                onClick={() => updateField("photo", "")}
                className="btn btn-ghost btn-sm font-semibold text-base-content/55 hover:bg-error/10 hover:text-error"
              >
                Remove photo
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field id="profile-name" label="Full name" error={errors.name}>
            <input
              id="profile-name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              className={INPUT_CLASSES}
              required
            />
          </Field>

          <Field
            id="profile-email"
            label="Email"
            hint="Email is managed by your login account."
          >
            <input
              id="profile-email"
              type="email"
              value={email}
              readOnly
              className={`${INPUT_CLASSES} cursor-not-allowed bg-base-200/60 text-base-content/60`}
            />
          </Field>

          <Field id="profile-phone" label="Phone number" error={errors.phone}>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              value={form.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="+1 512 555 0142"
              className={INPUT_CLASSES}
            />
          </Field>

          <Field
            id="profile-photo"
            label="Photo URL"
            error={errors.photo}
            hint="Paste a public image URL or upload one above."
          >
            <input
              id="profile-photo"
              type="url"
              value={form.photo}
              onChange={(event) => updateField("photo", event.target.value)}
              placeholder="https://example.com/photo.jpg"
              className={INPUT_CLASSES}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field
              id="profile-address"
              label="Address"
              error={errors.address}
              hint="Used to prefill delivery details on future bookings."
            >
              <textarea
                id="profile-address"
                rows={3}
                autoComplete="street-address"
                maxLength={500}
                value={form.address}
                onChange={(event) => updateField("address", event.target.value)}
                placeholder="Street, city, state, ZIP code"
                className={`${INPUT_CLASSES} h-auto resize-y py-2.5`}
              />
            </Field>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-base-300 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            disabled={saving}
            className="btn btn-outline border-base-300 font-semibold text-base-content/70 hover:border-base-content/30 hover:bg-base-200"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="btn btn-primary font-semibold shadow-sm shadow-primary/20"
          >
            {saving ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Saving…
              </>
            ) : (
              "Save changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
