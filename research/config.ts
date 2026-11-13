/**
 * Every setting of the registered benchmark, in one place. It mirrors research/PREREGISTRATION.md;
 * change a value here and the pre-registration no longer describes the run.
 */
import type { InstanceSettings } from '../src/utils/routing/instance.ts'

export const SIZES = [50, 100, 150] as const
export const INSTANCES_PER_SIZE = 40
export const BOOTSTRAP_RESAMPLES = 2000
export const SEED_PREFIX = 'pf|v1'
export const BOOTSTRAP_SEED = 'pf|boot|v1'

/** Plastic waiting at each point (kg) and what one truck carries (kg): assumptions, not measurements. */
export const DEMAND = { min: 20, max: 120 } as const
export const CAPACITY_KG = 800

export const BASE_SETTINGS: Omit<InstanceSettings, 'size'> = { demandMin: DEMAND.min, demandMax: DEMAND.max, capacity: CAPACITY_KG }

/** Hypothesis targets (relative reduction of the total distance), fixed before any run. */
export const TARGETS = { H1: 0.1, H2: 0.15, H3: 0.02 } as const

/** Assumed truck: 70 L per 100 km (published urban refuse-truck values lie between about 55 and 80). */
export const FUEL_L_PER_100KM = 70
/** UK DEFRA factor for mineral diesel, kg CO2 per litre (read through a data aggregator; check the official workbook). */
export const CO2_KG_PER_LITRE = 2.66

/** The edge-of-city depot of the sensitivity run (chosen before any run). */
export const EDGE_DEPOT = { lat: 47.05, lon: 28.76 } as const

export interface Variation {
  id: string
  label: string
  size: number
  settings: Omit<InstanceSettings, 'size'>
  recyclingOnly?: boolean
  edgeDepot?: boolean
}

/** One assumption changed at a time (Amendment 1: N = 100, 40 instances; recycling-only: N = 50). */
export const VARIATIONS: Variation[] = [
  { id: 'cap500', label: 'Truck capacity 500 kg', size: 100, settings: { ...BASE_SETTINGS, capacity: 500 } },
  { id: 'cap1200', label: 'Truck capacity 1,200 kg', size: 100, settings: { ...BASE_SETTINGS, capacity: 1200 } },
  { id: 'light', label: 'Light containers (10–60 kg)', size: 100, settings: { ...BASE_SETTINGS, demandMin: 10, demandMax: 60 } },
  { id: 'heavy', label: 'Heavy containers (40–200 kg)', size: 100, settings: { ...BASE_SETTINGS, demandMin: 40, demandMax: 200 } },
  { id: 'recycling', label: 'Recycling points only (N = 50)', size: 50, settings: BASE_SETTINGS, recyclingOnly: true },
  { id: 'edge', label: 'Depot at the edge of the city', size: 100, settings: BASE_SETTINGS, edgeDepot: true },
]
