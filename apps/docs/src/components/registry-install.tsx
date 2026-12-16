import { RegistryAdd } from '@/components/registry-add';
import { registryItemUrl } from '@/lib/helpers/install-commands';

export function RegistryInstall({ item }: { item: string }) {
  return <RegistryAdd target={registryItemUrl(item)} />;
}
