"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  return (
    <SessionProvider>
      {children}
      <Toaster
        // Dans l’administration, le bas de l’écran porte les onglets et les boutons.
        position={pathname.startsWith("/admin") ? "top-center" : "bottom-right"}
        duration={5000}
        toastOptions={{
          style: {
            background: "#C2410C",
            color: "white",
            border: "none",
          },
        }}
      />
    </SessionProvider>
  );
}