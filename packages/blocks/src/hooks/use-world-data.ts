"use client";

import { useEffect, useState } from "react";
import { WORLD_GEOJSON_URL } from "@/lib/constants/world";
import type { WorldData } from "@/lib/types/world";

export function useWorldData(url: string = WORLD_GEOJSON_URL): WorldData | null {
  const [world, setWorld] = useState<WorldData | null>(null);

  useEffect(() => {
    const request = new AbortController();
    const load = async () => {
      const response = await fetch(url, { signal: request.signal });
      if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);
      setWorld((await response.json()) as WorldData);
    };
    load().catch((error: unknown) => {
      if (!request.signal.aborted) console.error(error);
    });
    return () => request.abort();
  }, [url]);

  return world;
}
