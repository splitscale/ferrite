"use client";

import { useState } from "react";
import { randomSkeletonWidth } from "@/lib/helpers/sidebar";

export function useSkeletonWidth(): string {
  const [width] = useState(randomSkeletonWidth);
  return width;
}
