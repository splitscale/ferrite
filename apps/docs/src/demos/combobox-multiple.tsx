"use client";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
} from '@splitscale/ferrite';
import { useState } from 'react';

const ANALYSTS = ['Ines Duarte', 'Marek Novak', 'Aiko Tanaka', 'Tomas Reyes', 'Lena Fischer'];

export function ComboboxMultiple() {
  const [assignees, setAssignees] = useState<string[]>(['Aiko Tanaka']);

  return (
    <div className="w-80">
      <Combobox multiple items={ANALYSTS} value={assignees} onValueChange={setAssignees}>
        <ComboboxChips>
          {assignees.map((name) => (
            <ComboboxChip key={name} aria-label={name}>
              {name}
            </ComboboxChip>
          ))}
          <ComboboxChipsInput placeholder={assignees.length ? '' : 'Assign analysts'} />
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxEmpty>No analyst found</ComboboxEmpty>
          <ComboboxList>
            {(name: string) => (
              <ComboboxItem key={name} value={name}>
                {name}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
