"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { useEffect } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  return (
    <SessionProvider>
      {children}
      <Toaster
        position="bottom-right"
        duration={5000}
        toastOptions={{
          style: {
            background: "#FF385C",
            color: "white",
            border: "none",
          },
        }}
      />
    </SessionProvider>
  );
}