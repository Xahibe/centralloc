"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { Receipt } from "lucide-react";

export function InvoiceGenerator() {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/invoices", { method: "POST" });
      if (!res.ok) throw new Error("Erreur lors de la génération");
      const data = await res.json();
      toast.success(`${data.count || 0} facture(s) générée(s).`);
      window.location.reload();
    } catch (error) {
      toast.error("Échec de la génération des factures.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={handleGenerate} disabled={loading} className="gap-2">
      <Receipt className="w-4 h-4" />
      {loading ? "Génération..." : "Générer les factures du mois"}
    </Button>
  );
}