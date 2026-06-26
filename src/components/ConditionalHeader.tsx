"use client";

import { usePathname } from "next/navigation";
import { PublicHeader } from "./PublicHeader";

export function ConditionalHeader() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  if (isAdmin) return null;
  return <PublicHeader />;
}