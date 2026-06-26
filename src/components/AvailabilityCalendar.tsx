"use client";

import { Calendar } from "@/components/ui/calendar";
import { fr } from "date-fns/locale";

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
    <div className="p-3 sm:p-4 bg-white rounded-3xl shadow-sm border border-gray-200">
      <Calendar
        mode="multiple"
        selected={unavailableDates}
        onSelect={() => {}}
        locale={fr}
        fromDate={today}
        toDate={nextYear}
        disabled={(date) =>
          unavailableDates.some((d) => d.toDateString() === date.toDateString())
        }
        className="w-full flex justify-center"
      />
      <p className="text-xs text-gray-500 text-center mt-2">
        Dates grisées = indisponibles
      </p>
    </div>
  );
}