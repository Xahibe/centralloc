"use client";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

export function AnimatedCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const { ref, isVisible } = useInView(0.05);
  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-700 ease-out",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
        className
      )}
    >
      {children}
    </div>
  );
}