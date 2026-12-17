"use client";

import { useState } from "react";
import { ActionForm } from "@/components/shared/action-form";
import { NumberInput, SelectField } from "@/components/shared/form-fields";
import { WorkspaceNote } from "@/components/shared/workspace";
import { WATER_LITERS_PER_PERSON_DAY } from "@/lib/constants/emergency-response";
import { getSupplyChecks } from "@/lib/helpers/emergency-response";
import type { Shelter, Warehouse } from "@/lib/types/emergency-response";

const FIRST_LITERS = 1000;
const LITER_STEP = 100;
const MAX_LITERS = 20_000;

export type SupplyFormProps = {
  shelters: readonly Shelter[];
  warehouses: readonly Warehouse[];
  onSupply: (supply: { shelter: Shelter; warehouse: Warehouse; liters: number }) => void;
};

export function SupplyForm({ shelters, warehouses, onSupply }: SupplyFormProps) {
  const [shelterId, setShelterId] = useState(shelters[0]?.id ?? "");
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? "");
  const [liters, setLiters] = useState(FIRST_LITERS);
  const shelter = shelters.find(({ id }) => id === shelterId);
  const warehouse = warehouses.find(({ id }) => id === warehouseId);
  if (!shelter || !warehouse) return null;

  return (
    <ActionForm
      target="logistics"
      submitLabel="Send water"
      checks={getSupplyChecks({ shelter, warehouse, liters })}
      onSubmit={() => onSupply({ shelter, warehouse, liters })}
    >
      <SelectField
        label="To shelter"
        value={shelterId}
        options={shelters.map(({ id, name, occupancy }) => ({ value: id, label: `${name}, ${occupancy} people` }))}
        onValueChange={setShelterId}
      />
      <SelectField
        label="From depot"
        value={warehouseId}
        options={warehouses.map(({ id, name }) => ({ value: id, label: name }))}
        onValueChange={setWarehouseId}
      />
      <NumberInput label="Liters" value={liters} min={0} max={MAX_LITERS} step={LITER_STEP} onValueChange={setLiters} />
      <WorkspaceNote>Planned at {WATER_LITERS_PER_PERSON_DAY} L per person a day.</WorkspaceNote>
    </ActionForm>
  );
}
