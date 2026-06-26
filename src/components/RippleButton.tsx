"use client";

import React, { useState } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";

export function RippleButton({ children, onClick, className, ...props }: ButtonProps & { children: React.ReactNode }) {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { x, y, id }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600);
    onClick?.(e);
  };

  return (
    <Button className={`relative overflow-hidden ${className ?? ""}`} onClick={handleClick} {...props}>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute w-8 h-8 bg-white/30 rounded-full animate-ripple"
          style={{ left: ripple.x - 16, top: ripple.y - 16 }}
        />
      ))}
      {children}
    </Button>
  );
}