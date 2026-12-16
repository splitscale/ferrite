"use client";

import { useEffect, useRef } from 'react';

type EnvironmentGlobal = { process?: { env?: Record<string, string | undefined> } };

const isDevelopment = (globalThis as EnvironmentGlobal).process?.env?.NODE_ENV === 'development';

export function useRenderCount(label: string) {
  const count = useRef(0);
  count.current += 1;

  useEffect(() => {
    if (isDevelopment) {
      console.debug(`[render] ${label}: #${count.current}`);
    }
  });

  return count.current;
}
