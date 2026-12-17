"use client";

import { useLayoutEffect, useRef } from "react";

export function useMapLatest<Value>(value: Value) {
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  });
  return latest;
}
