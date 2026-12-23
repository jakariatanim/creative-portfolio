"use client";

import { useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";

interface UploadButtonProps {
  folder: "creative-portfolio/images" | "creative-portfolio/cv" | "creative-portfolio/logos";
  accept?: string;
  label?: string;
  onUploaded: (url: string) => void;
}

export function UploadButton({
  folder,
  accept = "image/jpeg,image/png,image/webp,image/avif",
  label = "Upload",
  onUploaded,
}: UploadButtonProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const signRes = await fetch("/api/admin/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder,
          mimeType: file.type,
          fileSize: file.size,
        }),
      });
      const signData = (await signRes.json().catch(() => ({}))) as {
        error?: string;
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        folder?: string;
        signature?: string;
        resourceType?: string;
      };
      if (!signRes.ok || !signData.signature || !signData.cloudName || !signData.apiKey) {
        setError(signData.error || "Upload signature failed");
        return;
      }

      const form = new FormData();
      form.append("file", file);
      form.append("api_key", signData.apiKey);
      form.append("timestamp", String(signData.timestamp));
      form.append("folder", signData.folder ?? folder);
      form.append("signature", signData.signature);

      const uploadUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/${signData.resourceType ?? "image"}/upload`;
      const upRes = await fetch(uploadUrl, { method: "POST", body: form });
      const upData = (await upRes.json().catch(() => ({}))) as {
        secure_url?: string;
        error?: { message?: string };
      };
      if (!upRes.ok || !upData.secure_url) {
        setError(upData.error?.message || "Cloudinary upload failed");
        return;
      }

      onUploaded(upData.secure_url);
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <label className="bento-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs">
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        {uploading ? "Uploading..." : label}
        <input
          type="file"
          accept={accept}
          onChange={handleFile}
          disabled={uploading}
          className="sr-only"
        />
      </label>
      {error ? <span className="text-[11px] text-red-400">{error}</span> : null}
    </div>
  );
}
