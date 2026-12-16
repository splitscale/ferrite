"use client";

import { useEffect, useState } from "react";

function useSyncedText(formatted: string) {
  const [text, setText] = useState(formatted);
  useEffect(() => setText(formatted), [formatted]);
  return [text, setText] as const;
}

export { useSyncedText };
