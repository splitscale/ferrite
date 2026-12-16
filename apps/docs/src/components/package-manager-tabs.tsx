import { CodeBlockTab, CodeBlockTabs, CodeBlockTabsList, CodeBlockTabsTrigger } from 'fumadocs-ui/components/codeblock';
import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { PACKAGE_MANAGER_GROUP, PACKAGE_MANAGERS, type PackageManagerCommands } from '@/lib/helpers/package-managers';

export interface PackageManagerTabsProps {
  commands: PackageManagerCommands;
}

export function PackageManagerTabs({ commands }: PackageManagerTabsProps) {
  return (
    <CodeBlockTabs defaultValue={PACKAGE_MANAGERS[0]} groupId={PACKAGE_MANAGER_GROUP} persist className="not-prose my-0">
      <CodeBlockTabsList>
        {PACKAGE_MANAGERS.map((manager) => (
          <CodeBlockTabsTrigger key={manager} value={manager}>
            {manager}
          </CodeBlockTabsTrigger>
        ))}
      </CodeBlockTabsList>
      {PACKAGE_MANAGERS.map((manager) => (
        <CodeBlockTab key={manager} value={manager}>
          <ServerCodeBlock lang="bash" code={commands[manager]} />
        </CodeBlockTab>
      ))}
    </CodeBlockTabs>
  );
}
