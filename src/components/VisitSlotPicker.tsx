"use client";

import { useState, useEffect } from "react";

interface VisitSlotPickerProps {
  propertyId: string;
  onSlotSelect: (slotId: string) => void;
}

export function VisitSlotPicker({ propertyId, onSlotSelect }: VisitSlotPickerProps) {
  const [slots, setSlots] = useState<{ id: string; date: string }[]>([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    fetch(`/api/visits?propertyId=${propertyId}`)
      .then((res) => res.json())
      .then((data) => setSlots(data));
  }, [propertyId]);

  if (slots.length === 0) return null;

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Choisissez un créneau de visite
      </label>
      <select
        value={selected}
        onChange={(e) => {
          setSelected(e.target.value);
          onSlotSelect(e.target.value);
        }}
        className="w-full rounded-full border border-gray-300 px-4 py-2 text-sm text-gray-700 bg-white"
      >
        <option value="">Sélectionner...</option>
        {slots.map((slot) => (
          <option key={slot.id} value={slot.id}>
            {new Date(slot.date).toLocaleString("fr-FR", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </option>
        ))}
      </select>
    </div>
  );
}