import type { Store } from "@/lib/types/store-locator";

export function filterStores({ stores, query }: { stores: readonly Store[]; query: string }): Store[] {
  const term = query.trim().toLowerCase();
  return stores.filter(({ name, address, neighborhood }) =>
    [name, address, neighborhood].some((field) => field.toLowerCase().includes(term)),
  );
}
