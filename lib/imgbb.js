"use client";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file) {
  if (!file) {
    return "Choose an image to upload.";
  }

  if (!file.type || !file.type.startsWith("image/")) {
    return "Choose a valid image file (JPG, PNG, WebP, or GIF).";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Images must be 5 MB or smaller.";
  }

  return "";
}

/**
 * Upload an image to imgbb from the browser. Only the public imgbb API key is
 * used here; it is stored in NEXT_PUBLIC_IMGBB_API_KEY.
 */
export async function uploadImageToImgbb(file) {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Image uploads are not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to the client environment.",
    );
  }

  const fileError = validateImageFile(file);

  if (fileError) {
    throw new Error(fileError);
  }

  const body = new FormData();
  body.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body,
    },
  );

  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success || !payload?.data?.url) {
    throw new Error(
      payload?.error?.message || "The image could not be uploaded. Try again.",
    );
  }

  return payload.data.url;
}
