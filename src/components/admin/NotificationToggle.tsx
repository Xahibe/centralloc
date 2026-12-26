"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { toast } from "sonner";

type State = "loading" | "unsupported" | "blocked" | "off" | "on";

const toBytes = (key: string) => {
  const raw = atob((key + "=".repeat((4 - (key.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};
const api = async (method: string, body?: object) => {
  const res = await fetch("/api/admin/push", { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error();
  return res.json();
};

/** Active les notifications de demandes sur ce téléphone. */
export function NotificationToggle({ className }: { className: string }) {
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setState("unsupported");
      if (Notification.permission === "denied") return setState("blocked");
      const reg = await navigator.serviceWorker.ready;
      setState((await reg.pushManager.getSubscription()) ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, []);

  const enable = async () => {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return setState(permission === "denied" ? "blocked" : "off");
    const { publicKey } = await api("GET");
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(publicKey) });
    try {
      const { tested } = await api("POST", sub.toJSON());
      setState("on");
      toast.success(tested ? "Notifications activées. Un essai vient de partir." : "Notifications activées, mais l’essai n’est pas parti.");
    } catch (error) {
      await sub.unsubscribe();
      throw error;
    }
  };
  const disable = async () => {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) {
      await api("DELETE", { endpoint: sub.endpoint });
      await sub.unsubscribe();
    }
    setState("off");
    toast.success("Notifications désactivées sur ce téléphone.");
  };

  if (state === "loading") return null;
  const note = {
    on: "Activées sur ce téléphone",
    off: "Être prévenu à chaque demande",
    blocked: "Bloquées : à autoriser dans les réglages du navigateur",
    unsupported: "Non disponibles ici. Sur iPhone, installez d’abord l’application.",
  }[state];
  const Icon = state === "on" ? Bell : BellOff;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={state === "on"}
      disabled={busy || state === "blocked" || state === "unsupported"}
      className={`${className} !h-auto min-h-14 py-2`}
      onClick={async () => {
        setBusy(true);
        try {
          await (state === "on" ? disable() : enable());
        } catch {
          toast.error("Le réglage n’a pas été enregistré. Vérifiez la connexion et réessayez.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <Icon className={`h-5 w-5 flex-shrink-0 ${state === "on" ? "text-brand" : "text-muted"}`} aria-hidden />
      <span className="min-w-0 flex-1">
        Notifications
        <span className="block text-sm font-normal text-muted">{busy ? "Un instant…" : note}</span>
      </span>
      {(state === "on" || state === "off") && (
        <span aria-hidden className={`flex h-7 w-12 flex-shrink-0 items-center rounded-full p-1 ${state === "on" ? "justify-end bg-success" : "bg-zinc-300"}`}><span className="h-5 w-5 rounded-full bg-white" /></span>
      )}
    </button>
  );
}
