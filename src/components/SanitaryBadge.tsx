import { cn } from "@/lib/utils";
import { ShieldCheck } from "lucide-react";

interface SanitaryBadgeProps {
  score: number;
  comment?: string | null;
  date?: Date | null;
  showDetails?: boolean;
  compact?: boolean;
  className?: string;
}

const scoreConfig = {
  high: {
    bg: "bg-green-100",
    text: "text-green-800",
    border: "border-green-300",
    label: "Excellent",
  },
  medium: {
    bg: "bg-yellow-100",
    text: "text-yellow-800",
    border: "border-yellow-300",
    label: "Correct",
  },
  low: {
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-300",
    label: "À améliorer",
  },
};

export function SanitaryBadge({
  score,
  comment,
  date,
  showDetails = false,
  compact = false,
  className,
}: SanitaryBadgeProps) {
  const config =
    score >= 4 ? scoreConfig.high : score >= 3 ? scoreConfig.medium : scoreConfig.low;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span
        className={cn(
          "inline-flex w-fit items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border",
          config.bg,
          config.text,
          config.border
        )}
      >
        <ShieldCheck className="w-4 h-4" aria-hidden />
        <span className="sr-only">Note sanitaire</span>
        <span>{score}/5</span>
        {!compact && <span className="hidden sm:inline">· {config.label}</span>}
      </span>
      {showDetails && comment && (
        <p className="text-xs text-gray-600 mt-1 ml-1">{comment}</p>
      )}
      {showDetails && date && (
        <p className="text-xs text-gray-400 ml-1">
          Dernier contrôle : {new Date(date).toLocaleDateString("fr-FR")}
        </p>
      )}
    </div>
  );
}