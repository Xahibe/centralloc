"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Step = "credentials" | "code";

export default function AdminLoginPage() {
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [devMode, setDevMode] = useState(false);

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.twoFactor === false) {
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });
        if (!result || result.error) {
          setError("Identifiants incorrects");
          return;
        }
        window.location.href = "/admin";
        return;
      }
      // Étape code même si l'e-mail est inconnu : c'est voulu (pas de
      // divulgation d'appartenance à l'allowlist).
      if (data?.devMode) setDevMode(true);
      setStep("code");
    } catch {
      setError("Erreur réseau, réessayez.");
    } finally {
      setLoading(false);
    }
  };

  const handleCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await signIn("credentials", {
        email,
        password,
        code,
        redirect: false,
      });
      if (!result || result.error) {
        setError("Code incorrect ou expiré");
        setLoading(false);
        return;
      }
      window.location.href = "/admin";
    } catch {
      setError("Erreur réseau, réessayez.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 max-sm:[&_input]:h-12 max-sm:[&_input]:text-base max-sm:[&_button[type=submit]]:h-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/gestion-192x192.png" width={56} height={56} alt="" className="mx-auto mb-4" />
        <h1 className="mb-6 text-center text-2xl font-bold text-ink">CentralLoc Gestion</h1>

        {step === "credentials" && (
          <form onSubmit={handleCredentials} className="space-y-4">
            <div>
              <label htmlFor="l-email" className="block text-sm font-medium text-neutral-700 mb-1">
                Email
              </label>
              <Input
                id="l-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="l-mdp" className="block text-sm font-medium text-neutral-700 mb-1">
                Mot de passe
              </label>
              <Input
                id="l-mdp"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="text-red-600 text-sm text-center">{error}</p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Connexion..." : "Continuer"}
            </Button>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={handleCode} className="space-y-4">
            <p className="text-sm text-neutral-700 text-center">
              Saisissez le code à 6 chiffres envoyé à votre e-mail.
            </p>
            <div>
              <label htmlFor="l-code" className="block text-sm font-medium text-neutral-700 mb-1">
                Code de connexion
              </label>
              <Input
                id="l-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
                autoFocus
              />
            </div>
            {devMode && (
              <p className="text-xs text-amber-700 text-center">
                Mode dev : le code est affiché dans la console serveur.
              </p>
            )}
            {error && (
              <p className="text-red-600 text-sm text-center">{error}</p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Vérification..." : "Se connecter"}
            </Button>
            <button
              type="button"
              className="w-full text-xs text-neutral-500 hover:text-neutral-700"
              onClick={() => {
                setStep("credentials");
                setCode("");
                setError("");
              }}
            >
              Changer d'e-mail
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
