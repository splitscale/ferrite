"use client";

import { useState } from 'react';

import { FileCode, Folder, FolderOpen } from 'lucide-react';

import { Tree, TreeGroup, TreeItem, TreeItemLabel } from '@splitscale/ferrite';

export function TreeControlled() {
  const [expanded, setExpanded] = useState(true);

  return (
    <Tree className="w-72" aria-label="Clusters">
      <TreeItem expanded={expanded}>
        <TreeItemLabel icon={expanded ? <FolderOpen /> : <Folder />} onExpandedChange={setExpanded}>
          clusters
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem><TreeItemLabel icon={<FileCode />}>wh-prod-01</TreeItemLabel></TreeItem>
          <TreeItem><TreeItemLabel icon={<FileCode />}>wh-prod-02</TreeItemLabel></TreeItem>
        </TreeGroup>
      </TreeItem>
    </Tree>
  );
}
