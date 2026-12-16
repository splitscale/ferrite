'use client';

import { FileCode, Folder, FolderOpen, Settings } from 'lucide-react';

import { Tree, TreeGroup, TreeItem, TreeItemLabel } from '@splitscale/ferrite';

export function TreeNested() {
  return (
    <Tree className="w-72" aria-label="Project files">
      <TreeItem expanded>
        <TreeItemLabel icon={<FolderOpen />}>pipelines</TreeItemLabel>
        <TreeGroup>
          <TreeItem expanded>
            <TreeItemLabel icon={<FolderOpen />}>ingest</TreeItemLabel>
            <TreeGroup>
              <TreeItem><TreeItemLabel icon={<FileCode />} selected secondaryLabel="4 KB">orders.sql</TreeItemLabel></TreeItem>
              <TreeItem><TreeItemLabel icon={<FileCode />} secondaryLabel="9 KB">users.sql</TreeItemLabel></TreeItem>
            </TreeGroup>
          </TreeItem>
          <TreeItem expanded={false}>
            <TreeItemLabel icon={<Folder />}>export</TreeItemLabel>
            <TreeGroup>
              <TreeItem><TreeItemLabel icon={<FileCode />}>reports.sql</TreeItemLabel></TreeItem>
            </TreeGroup>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem><TreeItemLabel icon={<Settings />} disabled>config.yaml</TreeItemLabel></TreeItem>
    </Tree>
  );
}
