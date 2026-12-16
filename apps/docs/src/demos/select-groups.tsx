'use client';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@splitscale/ferrite';

export function SelectGroups() {
  return (
    <div className="w-64">
      <Select>
        <SelectTrigger size="sm" aria-label="Pipeline">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Ingestion</SelectLabel>
            <SelectItem value="kafka-raw">kafka-raw</SelectItem>
            <SelectItem value="s3-landing">s3-landing</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Transform</SelectLabel>
            <SelectItem value="dedupe-events">dedupe-events</SelectItem>
            <SelectItem value="sessionize">sessionize</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
