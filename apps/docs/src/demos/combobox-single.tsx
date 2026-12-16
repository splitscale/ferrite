'use client';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@splitscale/ferrite';

const DATASETS = ['sensor-readings', 'billing-events', 'audit-log', 'clickstream', 'inventory-snapshots'];

export function ComboboxSingle() {
  return (
    <div className="w-72">
      <Combobox items={DATASETS}>
        <ComboboxInput placeholder="Search datasets" />
        <ComboboxContent>
          <ComboboxEmpty>No dataset found</ComboboxEmpty>
          <ComboboxList>
            {(dataset: string) => (
              <ComboboxItem key={dataset} value={dataset}>
                {dataset}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
