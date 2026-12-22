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
      // On passe à l'étape code même si l'e-mail n'est pas valide : c'est voulu
      // (pas de divulgation d'appartenance à l'allowlist).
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
      const verify = await fetch("/api/admin/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const vdata = await verify.json().catch(() => ({}));
      if (!vdata?.ok) {
        setError("Code incorrect ou expiré");
        setLoading(false);
        return;
      }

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
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8">
        <div className="mb-6 flex items-center justify-center">
          <span className="bg-orange-700 text-white text-xs px-2 py-0.5 rounded">
            Admin
          </span>
        </div>
        <h1 className="text-2xl font-bold text-center mb-6 text-neutral-900">
          Administration CentralLoc
        </h1>

        {step === "credentials" && (
          <form onSubmit={handleCredentials} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Email
              </label>
              <Input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Mot de passe
              </label>
              <Input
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
              {loading ? "Envoi du code..." : "Recevoir le code"}
            </Button>
            <p className="text-xs text-neutral-500 text-center">
              Un code à 6 chiffres sera envoyé à votre e-mail.
            </p>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={handleCode} className="space-y-4">
            <p className="text-sm text-neutral-700 text-center">
              Saisissez le code à 6 chiffres envoyé à votre e-mail.
            </p>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Code de connexion
              </label>
              <Input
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
