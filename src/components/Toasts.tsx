"use client";

import { Toaster } from "sonner";

/** Chargé seulement là où un message peut apparaître : fiche d'un bien et administration. */
export function Toasts() {
  return (
    <Toaster position="bottom-right" duration={5000} toastOptions={{ style: { background: "#C2410C", color: "white", border: "none" } }} />
  );
}
