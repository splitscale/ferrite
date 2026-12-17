"use client";

import { useState } from "react";
import { ActionForm } from "@/components/shared/action-form";
import { SelectField } from "@/components/shared/form-fields";
import { EVACUATION_LEVELS } from "@/lib/constants/emergency-response";
import { getEvacuationChecks, getSpaces } from "@/lib/helpers/emergency-response";
import type { AssessedZone, EvacuationLevel, EvacuationOrder, Shelter } from "@/lib/types/emergency-response";

const LEVEL_OPTIONS: { value: EvacuationLevel; label: string }[] = [
  { value: "order", label: EVACUATION_LEVELS.order.label },
  { value: "warning", label: EVACUATION_LEVELS.warning.label },
  { value: "none", label: "Lift notice" },
];

export type EvacuationFormProps = {
  zone: AssessedZone;
  hour: number;
  shelters: readonly Shelter[];
  ambulances: number;
  onOrder: (order: EvacuationOrder) => void;
};

export function EvacuationForm({ zone, hour, shelters, ambulances, onOrder }: EvacuationFormProps) {
  const [level, setLevel] = useState<EvacuationLevel>("order");
  const [shelterId, setShelterId] = useState(shelters[0]?.id ?? "");
  const shelter = shelters.find(({ id }) => id === shelterId);
  if (!shelter) return null;

  return (
    <ActionForm
      target="mass notification"
      submitLabel={level === "none" ? "Lift notice" : `Issue ${EVACUATION_LEVELS[level].label}`}
      checks={getEvacuationChecks({ zone, level, shelter, ambulances, hour })}
      onSubmit={() => onOrder({ zoneId: zone.id, level, shelterId })}
    >
      <SelectField label="Level" value={level} options={LEVEL_OPTIONS} onValueChange={setLevel} />
      <SelectField
        label="Receiving shelter"
        value={shelterId}
        options={shelters.map((option) => ({ value: option.id, label: `${option.name}, ${getSpaces(option)} free` }))}
        onValueChange={setShelterId}
      />
    </ActionForm>
  );
}
