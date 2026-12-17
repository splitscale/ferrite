import type { ReactNode } from "react";
import { MapLayerItem, MapLayerList } from "@splitscale/ferrite-map";
import { WorkspacePanel, WorkspaceSection } from "@/components/shared/workspace";

export type WorkspaceLayer<Id extends string> = { id: Id; label: string; count?: number; legend?: ReactNode };

export type LayerPanelProps<Id extends string> = {
  layers: readonly WorkspaceLayer<Id>[];
  visible: ReadonlySet<Id>;
  onToggle: (id: Id) => void;
  children?: ReactNode;
};

export function LayerPanel<Id extends string>({ layers, visible, onToggle, children }: LayerPanelProps<Id>) {
  return (
    <WorkspacePanel aria-label="Layers">
      <WorkspaceSection title="Layers">
        <MapLayerList className="-my-1.5">
          {layers.map(({ id, label, count, legend }) => (
            <MapLayerItem key={id} label={label} count={count} visible={visible.has(id)} onVisibleChange={() => onToggle(id)}>
              {legend}
            </MapLayerItem>
          ))}
        </MapLayerList>
      </WorkspaceSection>
      {children}
    </WorkspacePanel>
  );
}
