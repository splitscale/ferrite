'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@splitscale/ferrite';

const REGIONS = ['us-east-1', 'us-west-2', 'eu-central-1', 'ap-southeast-2'] as const;

export function SelectBasic() {
  return (
    <div className="w-64">
      <Select defaultValue="eu-central-1">
        <SelectTrigger aria-label="Deployment region">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {REGIONS.map((region) => (
            <SelectItem key={region} value={region}>
              {region}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
