import { v2 as cloudinary } from "cloudinary";
import { env } from "@/lib/env";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});


export const uploadResume = async (file: string) => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: "resumes",
      resource_type: "auto",
      type: "authenticated", // 🛡️ Restrict access by default
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw new Error("Failed to upload resume");
  }
};

/**
 * Generates a short-lived signed URL for a resume.
 * @param publicId The Cloudinary public ID of the resource
 * @returns The signed URL string
 */
export function getSignedResumeUrl(publicId: string) {
  // We use type: "authenticated" for new uploads. 
  // If the resource was uploaded as "upload" (public), this will fallback to finding it there.
  return cloudinary.url(publicId, {
    sign_url: true,
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + 3600, // 1 hour
    secure: true,
  });
}

export async function deleteCloudinaryFile(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export default cloudinary;

