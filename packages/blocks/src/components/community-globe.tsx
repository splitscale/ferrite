"use client";

import { useMemo, useRef, useState } from "react";
import { Map, MapControls, MapGeoJSON, type MapRef } from "@splitscale/ferrite-map";
import { MemberMarker } from "@/components/community-globe/member-marker";
import { MemberPopup } from "@/components/community-globe/member-popup";
import { MemberSidebar } from "@/components/community-globe/member-sidebar";
import { COMMUNITY_VIEW, MEMBERS } from "@/lib/constants/community-globe";
import { GLOBE_PROJECTION, WORLD_GEOJSON_URL } from "@/lib/constants/world";
import { groupMembers } from "@/lib/helpers/community-globe";
import type { Member, MemberFilter } from "@/lib/types/community-globe";

const ZOOM_STEPS = 2;

export function CommunityGlobe() {
  const mapRef = useRef<MapRef>(null);
  const [filter, setFilter] = useState<MemberFilter>("all");
  const [zoom, setZoom] = useState(COMMUNITY_VIEW.zoom);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const members = useMemo(() => MEMBERS.filter(({ awake }) => filter === "all" || awake), [filter]);
  const groups = useMemo(() => groupMembers({ members, zoom }), [members, zoom]);
  const selected = members.find(({ id }) => id === selectedId);

  const select = ({ id, longitude, latitude }: Member) => {
    setSelectedId(id);
    mapRef.current?.flyTo({ center: [longitude, latitude], zoom: COMMUNITY_VIEW.maxZoom });
  };

  return (
    <div className="flex h-dvh flex-col-reverse bg-surface text-fg md:flex-row">
      <MemberSidebar
        members={members}
        filter={filter}
        onFilterChange={setFilter}
        selectedId={selected?.id ?? null}
        onSelect={select}
      />
      <div className="min-h-0 min-w-0 flex-1">
        <Map
          ref={mapRef}
          {...COMMUNITY_VIEW}
          blank
          projection={GLOBE_PROJECTION}
          onViewportChange={(viewport) => setZoom(Math.round(viewport.zoom * ZOOM_STEPS) / ZOOM_STEPS)}
        >
          <MapGeoJSON data={WORLD_GEOJSON_URL} linePaint={false} />
          {groups.map((group) => (
            <MemberMarker key={group.lead.id} group={group} onSelect={select} />
          ))}
          {selected ? <MemberPopup key={selected.id} member={selected} onClose={() => setSelectedId(null)} /> : null}
          <MapControls className="bottom-2" />
        </Map>
      </div>
    </div>
  );
}
