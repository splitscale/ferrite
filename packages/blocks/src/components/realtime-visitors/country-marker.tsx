import { cn } from "@splitscale/ferrite";
import { MapMarker, MarkerContent, MarkerLabel } from "@splitscale/ferrite-map";
import { getFlagUrl } from "@/lib/helpers/realtime-visitors";
import type { VisitorCountry } from "@/lib/types/realtime-visitors";

export type CountryMarkerProps = { country: VisitorCountry; selected: boolean; onSelect: (code: string) => void };

export function CountryMarker({ country, selected, onSelect }: CountryMarkerProps) {
  const { code, name, longitude, latitude, visitors, label } = country;
  return (
    <MapMarker
      longitude={longitude}
      latitude={latitude}
      opacityWhenCovered="0"
      subpixelPositioning
      onClick={() => onSelect(code)}
    >
      <MarkerContent>
        <img
          src={getFlagUrl({ code, shape: "1x1" })}
          alt=""
          draggable={false}
          className={cn("size-6 rounded-full border-2", selected ? "border-primary" : "border-surface-raised")}
        />
        <MarkerLabel position={label} className="rounded-xs border border-border-strong bg-surface-raised px-1">
          {name} <span className="text-fg-muted tabular-nums">{visitors}</span>
        </MarkerLabel>
      </MarkerContent>
    </MapMarker>
  );
}
