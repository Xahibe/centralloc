"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, X } from "lucide-react";
import Image from "next/image";

interface FileUploadProps {
  onUpload: (files: File[]) => void;
  existingFiles?: { url: string; id?: string }[];
  onRemoveExisting?: (id: string) => void;
  maxFiles?: number;
}

export function FileUpload({
  onUpload,
  existingFiles = [],
  onRemoveExisting,
  maxFiles = 10,
}: FileUploadProps) {
  const [previews, setPreviews] = useState<string[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newPreviews = acceptedFiles.map((file) => URL.createObjectURL(file));
      setPreviews((prev) => [...prev, ...newPreviews]);
      onUpload(acceptedFiles);
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxFiles,
  });

  const removePreview = (index: number) => {
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className="border-2 border-dashed border-gray-300 rounded-3xl p-6 text-center cursor-pointer hover:border-airbnb transition"
      >
        <input {...getInputProps()} />
        <UploadCloud className="mx-auto h-10 w-10 text-gray-400" />
        <p className="mt-2 text-sm text-gray-600">
          {isDragActive
            ? "Déposez les images ici..."
            : "Glissez-déposez des images, ou cliquez pour sélectionner"}
        </p>
        <p className="text-xs text-gray-400">PNG, JPG, WebP jusqu'à 5 Mo</p>
      </div>

      {(existingFiles.length > 0 || previews.length > 0) && (
        <div className="grid grid-cols-4 gap-3">
          {existingFiles.map((file) => (
            <div
              key={file.id || file.url}
              className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100"
            >
              <Image
                src={file.url}
                alt="existante"
                fill
                className="object-cover"
              />
              {onRemoveExisting && file.id && (
                <button
                  onClick={() => onRemoveExisting(file.id!)}
                  className="absolute top-1 right-1 bg-white/80 rounded-full p-1"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
          {previews.map((preview, idx) => (
            <div
              key={idx}
              className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100"
            >
              <Image
                src={preview}
                alt="prévisualisation"
                fill
                className="object-cover"
              />
              <button
                onClick={() => removePreview(idx)}
                className="absolute top-1 right-1 bg-white/80 rounded-full p-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}