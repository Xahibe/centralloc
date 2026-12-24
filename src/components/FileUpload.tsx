"use client";

import { useEffect, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { shrinkPhoto } from "@/lib/shrinkPhoto";

interface FileUploadProps {
  files: File[];
  onChange: (files: File[]) => void;
  existing?: { url: string; id: string }[];
  onRemoveExisting?: (id: string) => void;
  maxFiles?: number;
}

export function FileUpload({ files, onChange, existing = [], onRemoveExisting, maxFiles = 10 }: FileUploadProps) {
  const [working, setWorking] = useState(false);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const onDrop = async (accepted: File[]) => {
    const room = maxFiles - files.length;
    if (accepted.length > room) toast.error(`${maxFiles} nouvelles photos au maximum par envoi.`);
    setWorking(true);
    const ready: File[] = [];
    let unreadable = 0;
    // L'une après l'autre : un petit téléphone n'a pas la mémoire pour dix photos à la fois.
    for (const file of accepted.slice(0, room)) {
      try {
        ready.push(await shrinkPhoto(file));
      } catch {
        unreadable++;
      }
    }
    if (unreadable) toast.error(`${unreadable} photo${unreadable > 1 ? "s" : ""} illisible${unreadable > 1 ? "s" : ""}. Essayez en JPG ou PNG.`);
    onChange([...files, ...ready]);
    setWorking(false);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: working,
    accept: { "image/*": [] },
  });

  const thumb = (key: string, src: string, remove?: () => void) => (
    <li key={key} className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-full w-full object-cover" />
      {remove && (
        <button type="button" onClick={remove} aria-label="Retirer cette photo" className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink shadow"><X className="h-4 w-4" aria-hidden /></span>
        </button>
      )}
    </li>
  );

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={`flex min-h-24 cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-5 font-semibold transition ${isDragActive ? "border-brand text-brand" : "border-gray-300 text-ink hover:border-brand"}`}
      >
        <input {...getInputProps()} aria-label="Ajouter des photos" />
        <ImagePlus className="h-6 w-6 text-brand" aria-hidden />
        {working ? "Préparation des photos…" : "Ajouter des photos"}
      </div>

      {(existing.length > 0 || files.length > 0) && (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {existing.map((p) => thumb(p.id, p.url, onRemoveExisting && (() => onRemoveExisting(p.id))))}
          {files.map((_, i) => thumb(previews[i], previews[i], () => onChange(files.filter((__, j) => j !== i))))}
        </ul>
      )}
    </div>
  );
}
