"use client";

import { useEffect, useState } from "react";
import { useMap, type MapPosition } from "@splitscale/ferrite-map";
import { WORLD_SIZE_PX } from "@/lib/constants/world";

const GLOBE_SCALE = 1.08;
const FOCUS_DURATION_MS = 1000;
const SPIN_DEGREES_PER_MS = 0.005;
const RADIANS_PER_DEGREE = Math.PI / 180;

export function useGlobeFit(): void {
  const { map } = useMap();

  useEffect(() => {
    if (!map) return;
    const fit = () => {
      const { clientWidth, clientHeight } = map.getContainer();
      const diameter = Math.min(clientWidth, clientHeight) * GLOBE_SCALE;
      const shrink = Math.cos(map.getCenter().lat * RADIANS_PER_DEGREE);
      map.setZoom(Math.log2((diameter * Math.PI * shrink) / WORLD_SIZE_PX));
    };
    fit();
    map.on("resize", fit);
    return () => {
      map.off("resize", fit);
    };
  }, [map]);
}

export function useGlobeFocus({ focus, restLatitude }: { focus: MapPosition | undefined; restLatitude: number }): void {
  const { map } = useMap();
  const longitude = focus?.longitude;
  const latitude = focus?.latitude ?? restLatitude;

  useEffect(() => {
    map?.easeTo({ center: [longitude ?? map.getCenter().lng, latitude], duration: FOCUS_DURATION_MS });
  }, [map, longitude, latitude]);
}

export function useGlobeHover(): boolean {
  const { map } = useMap();
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!map) return;
    const container = map.getCanvasContainer();
    const enter = () => setIsHovered(true);
    const leave = () => setIsHovered(false);
    container.addEventListener("pointerenter", enter);
    container.addEventListener("pointerleave", leave);
    return () => {
      container.removeEventListener("pointerenter", enter);
      container.removeEventListener("pointerleave", leave);
    };
  }, [map]);

  return isHovered;
}

export function useGlobeSpin(isActive: boolean): void {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded || !isActive) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let previous = performance.now();
    const spin = (now: number) => {
      if (!map.isMoving()) {
        const { lng, lat } = map.getCenter();
        map.jumpTo({ center: [lng - (now - previous) * SPIN_DEGREES_PER_MS, lat] });
      }
      previous = now;
      frame = requestAnimationFrame(spin);
    };
    let frame = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(frame);
  }, [map, isLoaded, isActive]);
}
