"use client";

import { useState } from "react";
import { randomSkeletonWidth } from "@/registry/ferrite/lib/helpers/sidebar";

export function useSkeletonWidth(): string {
  const [width] = useState(randomSkeletonWidth);
  return width;
}
