import type { INTENTS } from "@/lib/constants/intent";

export type Intent = (typeof INTENTS)[number];

export interface IntentProps {
  intent?: Intent;
}
