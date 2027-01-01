const CLOUD_NAME = "dtun8attk";
const UPLOAD_PRESET = "social-media";

export async function uploadImageToCloudinary(file) {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", UPLOAD_PRESET);
  data.append("cloud_name", CLOUD_NAME);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: data },
  );

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.error?.message || "Image upload failed");
  }

  const url = payload.secure_url || payload.url;
  if (!url) {
    throw new Error("Image upload returned no URL");
  }

  return url;
}

export default uploadImageToCloudinary;
