"use client";

import { useMemo, useState } from "react";
import { VisitorGlobe } from "@/components/realtime-visitors/visitor-globe";
import { VisitorPanel } from "@/components/realtime-visitors/visitor-panel";
import { StatusDot } from "@/components/shared/status-dot";
import { useIntervalCount } from "@/hooks/use-interval-count";
import { UPDATE_INTERVAL_MS } from "@/lib/constants/realtime-visitors";
import { getVisitorSnapshot } from "@/lib/helpers/realtime-visitors";

export function RealtimeVisitors() {
  const updates = useIntervalCount(UPDATE_INTERVAL_MS);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const { visitorCount, eventCount, countries, sources } = useMemo(() => getVisitorSnapshot(updates), [updates]);
  const toggleCountry = (code: string) => setSelectedCode((current) => (current === code ? null : code));

  return (
    <div className="flex h-dvh flex-col bg-surface text-fg md:flex-row">
      <div className="relative min-h-0 min-w-0 flex-1">
        <VisitorGlobe countries={countries} selectedCode={selectedCode} onSelect={toggleCountry} />
        <div className="pointer-events-none absolute top-3 left-3">
          <p className="flex items-center gap-1.5 text-body-sm text-fg-muted">
            <StatusDot intent="success" />
            Active visitors
          </p>
          <p className="text-heading font-semibold tabular-nums">{visitorCount}</p>
        </div>
      </div>
      <VisitorPanel
        eventCount={eventCount}
        countries={countries}
        sources={sources}
        selectedCode={selectedCode}
        onSelect={toggleCountry}
      />
    </div>
  );
}
