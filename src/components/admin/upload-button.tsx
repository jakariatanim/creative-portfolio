"use client";

import { useState, type ChangeEvent } from "react";
import { Sparkles, Upload } from "lucide-react";

interface UploadButtonProps {
  folder: "creative-portfolio/images" | "creative-portfolio/cv" | "creative-portfolio/logos";
  accept?: string;
  label?: string;
  allowBgRemoval?: boolean;
  onUploaded: (url: string) => void;
}

export function UploadButton({
  folder,
  accept = "image/jpeg,image/png,image/webp,image/avif",
  label = "Upload",
  allowBgRemoval = false,
  onUploaded,
}: UploadButtonProps) {
  const [statusText, setStatusText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [removeBg, setRemoveBg] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const originalFile = e.target.files?.[0];
    e.target.value = "";
    if (!originalFile) return;

    setError("");
    setUploading(true);
    try {
      let fileToUpload: File = originalFile;

      if (allowBgRemoval && removeBg && originalFile.type.startsWith("image/")) {
        setStatusText("Removing background...");
        const { removeBackground } = await import("@imgly/background-removal");
        const blob = await removeBackground(originalFile);
        const baseName = originalFile.name.replace(/\.[^.]+$/, "") || "hero";
        fileToUpload = new File([blob], `${baseName}-nobg.png`, {
          type: "image/png",
        });
      }

      setStatusText("Uploading...");
      const signRes = await fetch("/api/admin/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder,
          mimeType: fileToUpload.type,
          fileSize: fileToUpload.size,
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
      form.append("file", fileToUpload);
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
      setError("Upload or background removal failed");
    } finally {
      setUploading(false);
      setStatusText("");
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      {allowBgRemoval ? (
        <label className="flex cursor-pointer items-center gap-2 text-xs text-fg">
          <input
            type="checkbox"
            checked={removeBg}
            onChange={(e) => setRemoveBg(e.target.checked)}
            disabled={uploading}
            className="h-4 w-4 accent-accent"
          />
          <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
          <span>Auto remove background (free AI)</span>
        </label>
      ) : null}

      <label className="bento-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs">
        <Upload className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        {uploading ? statusText || "Uploading..." : label}
        <input
          type="file"
          accept={accept}
          onChange={handleFile}
          disabled={uploading}
          className="sr-only"
        />
      </label>
      {error ? <span className="text-[11px] text-negative">{error}</span> : null}
    </div>
  );
}
