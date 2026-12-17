import { cellToBoundary, cellToLatLng, gridDisk, latLngToCell } from "h3-js";
import { getDistanceKm, rampBy, type MapCoordinates, type MapFillPaint, type MapPosition } from "@splitscale/ferrite-map";
import {
  CELL_MEASURES,
  COMPETITORS,
  DEMAND_RAMP,
  GROSS_MARGIN,
  GROWTH_CENTERS,
  H3_RESOLUTION,
  H3_RINGS,
  HUFF_DISTANCE_POWER,
  LEASE_POLICY,
  MIN_DISTANCE_KM,
  OPERATING_COST_SHARE,
  OWN_STORES,
  SITE_VIEW,
  SPEND_SHARE_OF_INCOME,
} from "@/lib/constants/site-selection";
import type { Candidate, CapturedCell, CellMeasure, DemandCell, SiteForecast, Store } from "@/lib/types/site-selection";
import type { ActionCheck } from "@/lib/types/workspace";

const DENSITY_RADIUS_KM = 6.5;
const RURAL_HOUSEHOLDS = 140;
const RURAL_INCOME = 79_000;
const THOUSAND = 1000;
const MILLION = 1_000_000;

const toPoint = ({ longitude, latitude }: MapPosition): MapCoordinates => [longitude, latitude];

function getDemographics(center: MapCoordinates) {
  const weights = GROWTH_CENTERS.map((place) => ({
    ...place,
    weight: Math.exp(-((getDistanceKm(center, place.center) / DENSITY_RADIUS_KM) ** 2)),
  }));
  const totalWeight = weights.reduce((total, { weight }) => total + weight, 0);
  const households = Math.round(RURAL_HOUSEHOLDS + Math.max(...weights.map((place) => place.households * place.weight)));
  const localIncome = weights.reduce((total, { income, weight }) => total + income * weight, 0);
  const medianIncome = Math.round((localIncome + RURAL_INCOME) / (totalWeight + 1) / THOUSAND) * THOUSAND;
  return { households, medianIncome };
}

function buildCell(id: string): DemandCell {
  const [latitude, longitude] = cellToLatLng(id);
  const center: MapCoordinates = [longitude, latitude];
  const { households, medianIncome } = getDemographics(center);
  return {
    id,
    center,
    coordinates: cellToBoundary(id, true).map(([x, y]): MapCoordinates => [x, y]),
    households,
    medianIncome,
    demand: households * medianIncome * SPEND_SHARE_OF_INCOME,
  };
}

export function buildDemandCells(): DemandCell[] {
  const [longitude, latitude] = SITE_VIEW.center;
  return gridDisk(latLngToCell(latitude, longitude, H3_RESOLUTION), H3_RINGS).map(buildCell);
}

function getPull({ store, cell }: { store: Store; cell: DemandCell }): number {
  const distance = Math.max(MIN_DISTANCE_KM, getDistanceKm(toPoint(store), cell.center));
  return store.areaSqFt / distance ** HUFF_DISTANCE_POWER;
}

function getSales({ store, stores, cells }: { store: Store; stores: readonly Store[]; cells: readonly DemandCell[] }): number {
  return cells.reduce((total, cell) => {
    const allPull = stores.reduce((sum, rival) => sum + getPull({ store: rival, cell }), 0);
    return total + (cell.demand * getPull({ store, cell })) / allPull;
  }, 0);
}

export function getStoreSales(cells: readonly DemandCell[]) {
  const stores = [...OWN_STORES, ...COMPETITORS];
  return OWN_STORES.map((store) => {
    const sales = getSales({ store, stores, cells });
    return { store, sales, salesPerSqFt: sales / store.areaSqFt };
  });
}

export function forecastSite({ candidate, cells }: { candidate: Candidate; cells: readonly DemandCell[] }): SiteForecast {
  const before = [...OWN_STORES, ...COMPETITORS];
  const after = [...before, candidate];
  const sales = getSales({ store: candidate, stores: after, cells });
  const transfers = OWN_STORES.map((store) => ({
    store,
    lost: getSales({ store, stores: before, cells }) - getSales({ store, stores: after, cells }),
  }));
  const transferred = transfers.reduce((total, { lost }) => total + lost, 0);
  const netNewSales = sales - transferred;
  const yearlyProfit = netNewSales * (GROSS_MARGIN - OPERATING_COST_SHARE) - candidate.rentPerSqFt * candidate.areaSqFt;
  return {
    candidate,
    sales,
    salesPerSqFt: sales / candidate.areaSqFt,
    transferred,
    cannibalization: transferred / sales,
    netNewSales,
    paybackYears: yearlyProfit > 0 ? candidate.fitOutCost / yearlyProfit : Infinity,
    transfers,
    cells: cells.map((cell) => {
      const allPull = after.reduce((total, store) => total + getPull({ store, cell }), 0);
      return { ...cell, share: getPull({ store: candidate, cell }) / allPull };
    }),
  };
}

export function formatMillions(amount: number): string {
  return `$${(amount / MILLION).toFixed(1)}M`;
}

export function formatPercent(share: number): string {
  return `${(share * 100).toFixed(1)}%`;
}

export function formatPayback(years: number): string {
  return Number.isFinite(years) ? `${years.toFixed(1)} years` : "Never";
}

export function getLeaseChecks({ forecast, rentPerSqFt, isApproved }: { forecast: SiteForecast; rentPerSqFt: number; isApproved: boolean }): ActionCheck[] {
  const { paybackYears, cannibalization } = forecast;
  const { maxPaybackYears, maxCannibalization, maxRentPerSqFt } = LEASE_POLICY;
  return [
    { label: isApproved ? "Lease was already sent" : "No lease sent for this site yet", isMet: !isApproved },
    { label: `Payback ${formatPayback(paybackYears)}, limit ${maxPaybackYears}`, isMet: paybackYears <= maxPaybackYears },
    { label: `Cannibalization ${formatPercent(cannibalization)}, limit ${formatPercent(maxCannibalization)}`, isMet: cannibalization <= maxCannibalization },
    { label: `Rent $${rentPerSqFt} per sq ft, limit $${maxRentPerSqFt}`, isMet: rentPerSqFt <= maxRentPerSqFt },
  ];
}

const MEASURE_PROPERTY = { demand: "demand", income: "medianIncome", share: "share" } as const satisfies Record<CellMeasure, keyof CapturedCell>;

export function getCellPaint(measure: CellMeasure): MapFillPaint {
  const { max, ...range } = CELL_MEASURES[measure];
  const min = "min" in range ? range.min : 0;
  return {
    "fill-opacity": 1,
    "fill-color": rampBy({
      property: MEASURE_PROPERTY[measure],
      stops: [
        [min, DEMAND_RAMP[0]],
        [(min + max) / 2, DEMAND_RAMP[1]],
        [max, DEMAND_RAMP[2]],
      ],
    }),
  };
}
