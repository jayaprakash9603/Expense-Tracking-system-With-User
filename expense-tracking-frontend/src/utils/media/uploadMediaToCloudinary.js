const cloud_name = "dtun8attk";
const upload_preset = "social-media";

const MAX_VIDEO_DURATION_SECONDS = 60;

const MAX_IMAGE_SIZE_MB = 10;
const MAX_VIDEO_SIZE_MB = 100;

const getVideoDuration = (file) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";

    const timeout = setTimeout(() => {
      window.URL.revokeObjectURL(video.src);
      reject(new Error("Video metadata loading timeout"));
    }, 10000);

    video.onloadedmetadata = () => {
      clearTimeout(timeout);
      window.URL.revokeObjectURL(video.src);
      resolve(video.duration);
    };

    video.onerror = () => {
      clearTimeout(timeout);
      window.URL.revokeObjectURL(video.src);
      reject(new Error("Failed to load video metadata"));
    };

    video.src = URL.createObjectURL(file);
  });
};

export const validateMediaFile = async (file, mediaType) => {
  if (!file) {
    return { valid: false, error: "No file provided" };
  }

  if (mediaType === "image") {

    if (!file.type.startsWith("image/")) {
      return {
        valid: false,
        error: "Please upload a valid image file (JPEG, PNG, GIF, WebP)",
      };
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_IMAGE_SIZE_MB) {
      return {
        valid: false,
        error: `Image size should be less than ${MAX_IMAGE_SIZE_MB}MB`,
      };
    }
  } else if (mediaType === "video") {

    if (!file.type.startsWith("video/")) {
      return {
        valid: false,
        error: "Please upload a valid video file (MP4, WebM, MOV)",
      };
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_VIDEO_SIZE_MB) {
      return {
        valid: false,
        error: `Video size should be less than ${MAX_VIDEO_SIZE_MB}MB`,
      };
    }

    try {
      const duration = await getVideoDuration(file);
      if (duration > MAX_VIDEO_DURATION_SECONDS) {
        console.log(
          `Video is ${Math.round(duration)}s, will be trimmed to ${MAX_VIDEO_DURATION_SECONDS}s`,
        );

        return {
          valid: true,
          error: null,
          needsTrimming: true,
          originalDuration: duration,
        };
      }
    } catch (error) {
      console.error("Error checking video duration:", error);

    }
  }

  return { valid: true, error: null, needsTrimming: false };
};

export const uploadMediaToCloudinary = async (
  file,
  mediaType,
  onProgress = null,
) => {
  if (!file || !mediaType) {
    console.error("Missing file or mediaType");
    return null;
  }

  console.log(`Starting ${mediaType} upload:`, file.name, file.type, file.size);

  const validation = await validateMediaFile(file, mediaType);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", upload_preset);

  const needsTrimming = mediaType === "video" && validation.needsTrimming;
  if (needsTrimming) {
    console.log(
      `Video is ${Math.round(validation.originalDuration)}s, will apply URL transformation to trim to ${MAX_VIDEO_DURATION_SECONDS}s`,
    );
  }

  try {

    const uploadUrl = `https://api.cloudinary.com/v1_1/${cloud_name}/${mediaType}/upload`;
    console.log(
      "Uploading to:",
      uploadUrl,
      validation.needsTrimming ? "(with trimming)" : "",
    );

    if (onProgress) {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round(
              (event.loaded / event.total) * 100,
            );
            onProgress(percentComplete);
          }
        });

        xhr.addEventListener("load", () => {
          console.log("XHR load event, status:", xhr.status);
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              console.log("Upload successful:", response.secure_url);

              let finalUrl = response.secure_url || response.url;
              let finalDuration = response.duration;
              let wasTrimmed = false;

              if (needsTrimming && finalUrl) {

                finalUrl = finalUrl.replace(
                  "/upload/",
                  `/upload/du_${MAX_VIDEO_DURATION_SECONDS}/`,
                );
                finalDuration = Math.min(
                  response.duration || MAX_VIDEO_DURATION_SECONDS,
                  MAX_VIDEO_DURATION_SECONDS,
                );
                wasTrimmed = true;
                console.log(
                  "Applied URL trim transformation:",
                  finalUrl,
                  "Duration capped at:",
                  finalDuration,
                );
              }

              resolve({
                url: finalUrl,
                publicId: response.public_id,
                duration: finalDuration,
                width: response.width,
                height: response.height,
                format: response.format,
                trimmed: wasTrimmed,
              });
            } catch (parseError) {
              console.error("Failed to parse response:", xhr.responseText);
              reject(new Error("Failed to parse upload response"));
            }
          } else {
            console.error(
              "Upload failed, status:",
              xhr.status,
              xhr.responseText,
            );
            try {
              const errorResponse = JSON.parse(xhr.responseText);
              reject(
                new Error(
                  errorResponse.error?.message ||
                    `Upload failed with status ${xhr.status}`,
                ),
              );
            } catch {
              reject(new Error(`Upload failed with status ${xhr.status}`));
            }
          }
        });

        xhr.addEventListener("error", (e) => {
          console.error("XHR error event:", e);
          reject(new Error("Network error during upload"));
        });

        xhr.addEventListener("timeout", () => {
          console.error("XHR timeout");
          reject(new Error("Upload timed out"));
        });

        xhr.timeout = 300000;
        xhr.open("POST", uploadUrl);
        xhr.send(data);
      });
    }

    const res = await fetch(uploadUrl, {
      method: "POST",
      body: data,
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.error("Error uploading media:", errorData);
      throw new Error(errorData.error?.message || "Upload failed");
    }

    const fileData = await res.json();

    let finalUrl = fileData.secure_url || fileData.url;
    let finalDuration = fileData.duration;
    let wasTrimmed = false;

    if (needsTrimming && finalUrl) {

      finalUrl = finalUrl.replace(
        "/upload/",
        `/upload/du_${MAX_VIDEO_DURATION_SECONDS}/`,
      );
      finalDuration = Math.min(
        fileData.duration || MAX_VIDEO_DURATION_SECONDS,
        MAX_VIDEO_DURATION_SECONDS,
      );
      wasTrimmed = true;
      console.log(
        "Applied URL trim transformation:",
        finalUrl,
        "Duration capped at:",
        finalDuration,
      );
    }

    return {
      url: finalUrl,
      publicId: fileData.public_id,
      duration: finalDuration,
      width: fileData.width,
      height: fileData.height,
      format: fileData.format,
      trimmed: wasTrimmed,
    };
  } catch (error) {
    console.error("Upload failed:", error);
    throw error;
  }
};

export const getMediaType = (file) => {
  if (!file || !file.type) return null;

  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";

  return null;
};

export default uploadMediaToCloudinary;
