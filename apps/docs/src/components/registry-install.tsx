import Link from 'next/link';
import { RegistryAdd } from '@/components/registry-add';
import { registryItemName } from '@/lib/helpers/install-commands';
import { registryNamespace, registrySetupPath } from '@/lib/shared';

export function RegistryInstall({ item }: { item: string }) {
  return (
    <div data-slot="registry-install">
      <RegistryAdd target={registryItemName(item)} />
      <p className="mt-1 text-body-sm text-fg-muted">
        Needs the <code>{registryNamespace}</code> registry in <code>components.json</code>. <Link href={registrySetupPath}>Set it up</Link>.
      </p>
    </div>
  );
}
