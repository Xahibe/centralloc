"use client";

import { Calendar } from "@/components/ui/calendar";
import { fr } from "date-fns/locale/fr";

interface AvailabilityCalendarProps {
  unavailableDates: Date[];
}

export function AvailabilityCalendar({
  unavailableDates,
}: AvailabilityCalendarProps) {
  const today = new Date();
  const nextYear = new Date();
  nextYear.setFullYear(today.getFullYear() + 1);

  return (
    <div className="p-3 sm:p-4 bg-white rounded-2xl border border-zinc-200">
      <Calendar
        locale={fr}
        fromDate={today}
        toDate={nextYear}
        disabled={(date) => unavailableDates.some((d) => new Date(d).toDateString() === date.toDateString())}
        modifiers={{ booked: unavailableDates.map((d) => new Date(d)) }}
        modifiersClassNames={{ booked: "line-through" }}
        className="w-full flex justify-center"
      />
      <p className="text-xs text-muted text-center mt-2">Les dates barrées sont indisponibles.</p>
    </div>
  );
}
