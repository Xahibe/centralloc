"use client";

import { useEffect, useRef, useState } from "react";

/** Vrai quand l'élément approche de l'écran : on ne charge que ce qui va être vu. */
export function useNear<T extends HTMLElement>(margin = "250px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return;
    if (!("IntersectionObserver" in window)) return setNear(true);
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setNear(true), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [near, margin]);
  return [ref, near] as const;
}
