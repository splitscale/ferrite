import type * as GeoJSON from "geojson";
import type * as MapLibreGL from "maplibre-gl";
import type { MAP_COLOR_TOKENS } from "@/lib/constants/map";

export type MapLibreModule = typeof MapLibreGL;

export type MapTheme = "light" | "dark";

export type MapCoordinates = [longitude: number, latitude: number];

export type MapRef = MapLibreGL.Map;

export type MapStyleOption = string | MapLibreGL.StyleSpecification;

export type MapColors = Readonly<Record<keyof typeof MAP_COLOR_TOKENS, string>>;

export type MapViewport = {
  center: MapCoordinates;
  zoom: number;
  bearing: number;
  pitch: number;
};

export type MapPosition = {
  longitude: number;
  latitude: number;
};

export type MapPointerEvent = MapPosition & {
  originalEvent: MapLibreGL.MapLayerMouseEvent;
};

export type MapLayer = MapLibreGL.AddLayerObject;

export type MapFillPaint = NonNullable<MapLibreGL.FillLayerSpecification["paint"]>;

export type MapLinePaint = NonNullable<MapLibreGL.LineLayerSpecification["paint"]>;

export type MapLineLayout = NonNullable<MapLibreGL.LineLayerSpecification["layout"]>;

export type MapGeoJSONData<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties> =
  | GeoJSON.FeatureCollection<GeoJSON.Geometry, P>
  | GeoJSON.Feature<GeoJSON.Geometry, P>
  | GeoJSON.Geometry
  | string;

export type MapGeoJSONFeature<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties> = Omit<
  MapLibreGL.MapGeoJSONFeature,
  "properties"
> & { properties: P };

export type MapGeoJSONEvent<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties> = MapPointerEvent & {
  feature: MapGeoJSONFeature<P>;
};

export type MapArcDatum = {
  id: string | number;
  from: MapCoordinates;
  to: MapCoordinates;
};

export type MapArcEvent<T extends MapArcDatum = MapArcDatum> = MapPointerEvent & {
  arc: T;
};

export type RouteAnchor = "start" | "end" | "progress" | number;

export type RouteMeasure = {
  readonly cumulative: readonly number[];
  readonly total: number;
};

export type RouteLineStyle = {
  color: string;
  width: number;
  opacity: number;
  dashArray?: [number, number];
};
