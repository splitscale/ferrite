import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { PACKAGE_MANAGERS, type PackageManagerCommands } from '@/lib/helpers/package-managers';

export const PACKAGE_MANAGER_GROUP = 'package-manager';

export interface PackageManagerTabsProps {
  commands: PackageManagerCommands;
}

export function PackageManagerTabs({ commands }: PackageManagerTabsProps) {
  return (
    <Tabs items={[...PACKAGE_MANAGERS]} groupId={PACKAGE_MANAGER_GROUP} persist className="not-prose">
      {PACKAGE_MANAGERS.map((manager) => (
        <Tab key={manager} value={manager}>
          <ServerCodeBlock lang="bash" code={commands[manager]} />
        </Tab>
      ))}
    </Tabs>
  );
}
