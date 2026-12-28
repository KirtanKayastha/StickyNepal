import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif"
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export class StorageError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "StorageError";
    this.status = status;
  }
}

function cloudinarySelected() {
  return process.env.STORAGE_PROVIDER === "cloudinary";
}

function cloudinaryConfigured() {
  return (
    cloudinarySelected() &&
    !!process.env.CLOUDINARY_CLOUD_NAME &&
    !!process.env.CLOUDINARY_API_KEY &&
    !!process.env.CLOUDINARY_API_SECRET
  );
}

/** Render (and most PaaS hosts) reboot with a fresh filesystem — local writes would vanish. */
function ephemeralHost() {
  return process.env.RENDER === "true" || !!process.env.RENDER_EXTERNAL_URL;
}

async function uploadToCloudinary(buffer: Buffer, mime: string): Promise<string> {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
  const apiKey = process.env.CLOUDINARY_API_KEY!;
  const apiSecret = process.env.CLOUDINARY_API_SECRET!;
  const folder = process.env.CLOUDINARY_FOLDER || "stickynepal";
  const timestamp = Math.floor(Date.now() / 1000);
  const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(toSign).digest("hex");

  const form = new FormData();
  const ext = MIME_EXT[mime] || "png";
  form.append("file", new Blob([new Uint8Array(buffer)], { type: mime }), `upload.${ext}`);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: "POST",
    body: form
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new StorageError(`Cloudinary upload failed (${res.status}). ${text.slice(0, 160)}`, 502);
  }
  const data = (await res.json()) as { secure_url?: string };
  if (!data.secure_url) throw new StorageError("Cloudinary did not return an image URL.", 502);
  return data.secure_url;
}

export async function storeImage(file: File): Promise<{ url: string; provider: "local" | "cloudinary" }> {
  if (!file || typeof file === "string") throw new StorageError("No image file provided.");
  const ext = MIME_EXT[file.type];
  if (!ext) {
    throw new StorageError(
      "Unsupported image type. Upload a JPG, PNG, WebP, AVIF or GIF (SVG uploads are disabled for security)."
    );
  }
  if (file.size <= 0) throw new StorageError("The uploaded file is empty.");
  if (file.size > MAX_UPLOAD_BYTES) throw new StorageError("Image is too large. Maximum size is 5 MB.", 413);

  const buffer = Buffer.from(await file.arrayBuffer());

  // Product images go to Cloudinary whenever it is selected and configured.
  if (cloudinaryConfigured()) {
    const url = await uploadToCloudinary(buffer, file.type);
    return { url, provider: "cloudinary" };
  }

  // Cloudinary was explicitly selected but is incomplete: fail loudly instead of
  // silently writing to a disk that won't survive the next deploy.
  if (cloudinarySelected()) {
    throw new StorageError(
      "Cloudinary storage is selected but CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY or CLOUDINARY_API_SECRET is missing. Add the credentials to your environment variables and redeploy, or paste a hosted image URL instead.",
      503
    );
  }

  // Ephemeral hosts lose local files on every deploy/restart — refuse instead of
  // silently saving uploads that vanish.
  if (ephemeralHost()) {
    throw new StorageError(
      "This deployment does not keep local files. Configure Cloudinary (STORAGE_PROVIDER=cloudinary plus CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET) to upload product images, or paste a hosted image URL instead.",
      503
    );
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}.${ext}`;
  await fs.writeFile(path.join(dir, filename), buffer);
  return { url: `/uploads/${filename}`, provider: "local" };
}
