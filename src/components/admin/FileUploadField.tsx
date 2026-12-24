"use client";

import { useState } from "react";
import { Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

type FileUploadFieldProps = {
  folder:
    | "properties"
    | "projects"
    | "banners"
    | "gallery"
    | "services"
    | "documents"
    | "avatars";
  allowDocuments?: boolean;
  multiple?: boolean;
  label?: string;
  onUploaded: (url: string) => void;
  onUploadedMultiple?: (urls: string[]) => void;
};

export function FileUploadField({
  folder,
  allowDocuments = false,
  multiple = false,
  label = "Upload File",
  onUploaded,
  onUploadedMultiple,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError("");
    setOk(false);
    setUploading(true);
    const uploadedUrls: string[] = [];
    const failed: string[] = [];

    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        setProgress(files.length > 1 ? `Uploading ${i + 1}/${files.length}...` : "Uploading...");
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", folder);
        fd.append("allowDocuments", String(allowDocuments));

        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          failed.push(`${file.name}: ${data.error || "Upload failed"}`);
          continue;
        }
        uploadedUrls.push(data.url);
      }

      if (uploadedUrls.length > 0) {
        if (onUploadedMultiple) {
          onUploadedMultiple(uploadedUrls);
        } else {
          for (const url of uploadedUrls) onUploaded(url);
        }
        setOk(true);
        setTimeout(() => setOk(false), 3000);
      }

      if (failed.length > 0) {
        setError(failed.join(" • "));
      }
    } catch {
      setError("Network error while uploading.");
    } finally {
      setUploading(false);
      setProgress("");
      e.target.value = "";
    }
  };

  return (
    <div>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-bsr-green/40 bg-bsr-green-soft/40 px-3.5 py-2 text-xs font-bold text-bsr-green transition hover:bg-bsr-green-soft">
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : ok ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <Upload className="h-4 w-4" />
        )}
        <span>{uploading ? progress || "Uploading..." : ok ? "Uploaded!" : label}</span>
        <input
          type="file"
          multiple={multiple}
          accept={
            allowDocuments
              ? "image/jpeg,image/png,image/webp,application/pdf"
              : "image/jpeg,image/png,image/webp"
          }
          onChange={handleChange}
          disabled={uploading}
          className="hidden"
        />
      </label>
      {error && (
        <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
