import type { TimezoneOption } from "@/registry/ferrite/lib/types/timezone";

const OFFSET_PART_TYPE = "timeZoneName";
const LOCALE = "en-US";

function readOffset(timeZone: string) {
  const parts = new Intl.DateTimeFormat(LOCALE, { timeZone, timeZoneName: "shortOffset" }).formatToParts(new Date());
  return parts.find((part) => part.type === OFFSET_PART_TYPE)?.value ?? "";
}

function toOption(timeZone: string): TimezoneOption {
  return { value: timeZone, label: timeZone.replaceAll("_", " "), offset: readOffset(timeZone) };
}

function localTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function buildOptions(showLocalTimezone: boolean) {
  const options = Intl.supportedValuesOf("timeZone").map(toOption);
  if (!showLocalTimezone) return options;
  const local = localTimeZone();
  const localOption = { ...toOption(local), label: `${toOption(local).label} (Local)` };
  return [localOption, ...options.filter((option) => option.value !== local)];
}

export { buildOptions };
