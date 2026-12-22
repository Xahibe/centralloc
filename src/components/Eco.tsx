"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { Leaf } from "lucide-react";
import { isLite } from "@/lib/lite";

const EcoContext = createContext(false);

export function EcoProvider({ eco, children }: { eco: boolean; children: React.ReactNode }) {
  return <EcoContext.Provider value={eco}>{children}</EcoContext.Provider>;
}

/** En version légère, les photos Cloudinary sont demandées en petite taille et plus compressées. */
export function SmartImage(props: ImageProps) {
  const eco = useContext(EcoContext);
  const src = typeof props.src === "string" ? props.src : "";
  if (eco && src.includes("res.cloudinary.com") && src.includes("/upload/")) {
    // eslint-disable-next-line jsx-a11y/alt-text
    return <Image {...props} src={src.replace("/upload/", "/upload/q_auto:low,w_640,c_limit,f_auto/")} unoptimized />;
  }
  // eslint-disable-next-line jsx-a11y/alt-text
  return <Image quality={60} {...props} />;
}

export function EcoToggle() {
  const server = useContext(EcoContext);
  const [eco, setEco] = useState(server);
  useEffect(() => setEco(isLite()), []);
  return (
    <button
      type="button"
      aria-pressed={eco}
      onClick={() => {
        document.cookie = `eco=${eco ? "0" : "1"}; path=/; max-age=31536000; SameSite=Lax`;
        window.location.reload();
      }}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${eco ? "border-brand bg-brand text-white" : "border-gray-300 bg-white text-ink"}`}
    >
      <Leaf className="h-4 w-4" />
      Version légère {eco ? "activée" : ""}
    </button>
  );
}
