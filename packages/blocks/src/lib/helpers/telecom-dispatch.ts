import { getLengthKm, getOffset, type MapCoordinates, type MapPosition } from "@splitscale/ferrite-map";
import { CUT_STOP, DRIVE, FIBER_ROUTE, ISOCHRONE_BANDS } from "@/lib/constants/telecom-dispatch";
import type { CellSite, DispatchJob, SiteStatus, Technician, TechnicianMatch } from "@/lib/types/telecom-dispatch";
import type { ActionCheck } from "@/lib/types/workspace";

const MINUTES_PER_HOUR = 60;
const METERS_PER_KM = 1000;

const toPoint = ({ longitude, latitude }: MapPosition): MapCoordinates => [longitude, latitude];

export function getDrivePath({ from, to }: { from: MapPosition; to: MapPosition }): MapCoordinates[] {
  return [toPoint(from), [to.longitude, from.latitude], toPoint(to)];
}

export function getDriveMinutes({ from, to }: { from: MapPosition; to: MapPosition }): number {
  const corner: MapCoordinates = [to.longitude, from.latitude];
  const eastWestHours = getLengthKm([toPoint(from), corner]) / DRIVE.eastWestKmh;
  const northSouthHours = getLengthKm([corner, toPoint(to)]) / DRIVE.northSouthKmh;
  return DRIVE.startMinutes + (eastWestHours + northSouthHours) * MINUTES_PER_HOUR;
}

export function getIsochrones(center: MapPosition) {
  return ISOCHRONE_BANDS.map(({ minutes, label }) => {
    const hours = (minutes - DRIVE.startMinutes) / MINUTES_PER_HOUR;
    const reach = { eastKm: hours * DRIVE.eastWestKmh, northKm: hours * DRIVE.northSouthKmh };
    const corner = (eastKm: number, northKm: number) => getOffset({ from: toPoint(center), eastKm, northKm });
    return {
      id: label,
      coordinates: [corner(reach.eastKm, 0), corner(0, reach.northKm), corner(-reach.eastKm, 0), corner(0, -reach.northKm)],
    };
  });
}

export function getCutDistanceMeters({ longitude, latitude }: MapPosition): number {
  return Math.round(getLengthKm([...FIBER_ROUTE.slice(0, CUT_STOP + 1), [longitude, latitude]]) * METERS_PER_KM);
}

export function getSiteStatus({ stop, hasMicrowaveBackup }: CellSite): SiteStatus {
  if (stop <= CUT_STOP) return "Up";
  return hasMicrowaveBackup ? "Degraded" : "Down";
}

export function getSlaLeft({ slaMinutes, elapsedMinutes }: DispatchJob): number {
  return slaMinutes - elapsedMinutes;
}

export function matchTechnicians({ job, technicians }: { job: DispatchJob; technicians: readonly Technician[] }): TechnicianMatch[] {
  return technicians
    .map((technician) => {
      const driveMinutes = getDriveMinutes({ from: technician, to: job });
      const finishMinutes = driveMinutes + job.repairMinutes;
      const missingParts = job.parts
        .map((part) => ({ ...part, quantity: part.quantity - (technician.van[part.number] ?? 0) }))
        .filter(({ quantity }) => quantity > 0);
      const hasSkill = technician.skills.includes(job.skill);
      const isReady =
        hasSkill &&
        missingParts.length === 0 &&
        technician.status === "Available" &&
        finishMinutes <= Math.min(getSlaLeft(job), technician.shiftMinutesLeft);
      return { technician, driveMinutes, finishMinutes, missingParts, hasSkill, isReady };
    })
    .sort((first, second) => Number(second.isReady) - Number(first.isReady) || first.driveMinutes - second.driveMinutes);
}

export function formatMinutes(minutes: number): string {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / MINUTES_PER_HOUR);
  return hours === 0 ? `${rounded} min` : `${hours} h ${rounded % MINUTES_PER_HOUR} min`;
}

export function getAssignChecks({ job, match }: { job: DispatchJob; match: TechnicianMatch }): ActionCheck[] {
  const { technician, hasSkill, missingParts, finishMinutes } = match;
  const slaLeft = getSlaLeft(job);
  return [
    { label: `${technician.name} is ${technician.status.toLowerCase()}`, isMet: technician.status === "Available" },
    { label: `${hasSkill ? "Certified" : "Not certified"} for ${job.skill.toLowerCase()}`, isMet: hasSkill },
    {
      label:
        missingParts.length === 0
          ? "All parts are in the van"
          : `Missing ${missingParts.map(({ number, quantity }) => `${quantity} x ${number}`).join(", ")}`,
      isMet: missingParts.length === 0,
    },
    { label: `Fixed in ${formatMinutes(finishMinutes)}, ${formatMinutes(slaLeft)} left on the SLA`, isMet: finishMinutes <= slaLeft },
    { label: `${formatMinutes(technician.shiftMinutesLeft)} left on shift`, isMet: finishMinutes <= technician.shiftMinutesLeft },
  ];
}
