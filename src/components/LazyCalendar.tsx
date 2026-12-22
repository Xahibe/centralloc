"use client";

import dynamic from "next/dynamic";
import { useNear } from "@/lib/useNear";

const AvailabilityCalendar = dynamic(() => import("./AvailabilityCalendar").then((m) => m.AvailabilityCalendar), { ssr: false });

export function LazyCalendar({ unavailableDates }: { unavailableDates: Date[] }) {
  const [ref, near] = useNear<HTMLDivElement>();
  return <div ref={ref} className="min-h-[22rem]">{near && <AvailabilityCalendar unavailableDates={unavailableDates} />}</div>;
}
