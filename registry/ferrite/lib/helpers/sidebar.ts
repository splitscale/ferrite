import {
  SIDEBAR_COOKIE_MAX_AGE,
  SIDEBAR_COOKIE_NAME,
  SKELETON_MIN_WIDTH_PERCENT,
  SKELETON_WIDTH_RANGE_PERCENT,
} from "@/registry/ferrite/lib/constants/sidebar";

export function writeSidebarCookie(open: boolean): void {
  document.cookie = `${SIDEBAR_COOKIE_NAME}=${open}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
}

export function randomSkeletonWidth(): string {
  return `${Math.floor(Math.random() * SKELETON_WIDTH_RANGE_PERCENT) + SKELETON_MIN_WIDTH_PERCENT}%`;
}
