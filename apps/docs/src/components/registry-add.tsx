import { PackageManagerTabs } from '@/components/package-manager-tabs';
import { shadcnAddCommands } from '@/lib/helpers/package-managers';

export interface RegistryAddProps {
  target: string;
}

export function RegistryAdd({ target }: RegistryAddProps) {
  return <PackageManagerTabs commands={shadcnAddCommands(target)} />;
}
