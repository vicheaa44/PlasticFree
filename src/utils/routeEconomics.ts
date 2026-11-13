/**
 * The money model behind the Research page and docs/moldsef/. Pure functions, no I/O.
 *
 * Three separate questions:
 *  1. What do shorter routes save a collection district (fuel, CO₂, crew time)?
 *  2. How does that compare with putting a sensor in every container (commercial smart-waste platforms)?
 *  3. What does a school save if its students use PlasticFree's swaps?
 *
 * The distances and times are measured by research/benchmark.ts. Prices, wages and the truck's fuel use are
 * assumptions or published ranges, listed next to each constant.
 */
import { calcFootprint, TYPICAL_ANSWERS } from './footprint.ts'
import { defaultPerYear, findSwap, swapMoney, swapSavingKg } from './swaps.ts'

/** Euro to Moldovan leu: BNM official rate, pages for 5–6 Nov 2026 showed 20.1773 and 20.1089; rounded. */
export const MDL_PER_EUR = 20.1

/** A truck in urban collection service: 70 L per 100 km (published values lie between about 55 and 80 L/100 km). */
export const FUEL_L_PER_100KM = 70
/** UK DEFRA factor for mineral diesel, kg CO₂ per litre (read through a data aggregator; check the official workbook). */
export const CO2_KG_PER_LITRE = 2.66
/**
 * Diesel, MDL per litre. ASSUMPTION: press reports of ANRE price caps give about 20.3 lei in February 2026 and
 * 29 lei on 19 May 2026; no figure for November 2026 was found. Replace with the current cap on anre.md.
 */
export const DIESEL_MDL_PER_LITRE = 25
/** Cost of a driver and a loader for one hour, in MDL. ASSUMPTION, no source. */
export const CREW_MDL_PER_HOUR = 120

export interface TripTotals {
  km: number
  minutes: number
}

export interface TripCost {
  fuelLitres: number
  co2Kg: number
  fuelMdl: number
  crewMdl: number
  totalMdl: number
}

export interface CostInputs {
  fuelLitresPer100km: number
  co2KgPerLitre: number
  dieselMdlPerLitre: number
  crewMdlPerHour: number
}

export const DEFAULT_COSTS: CostInputs = {
  fuelLitresPer100km: FUEL_L_PER_100KM,
  co2KgPerLitre: CO2_KG_PER_LITRE,
  dieselMdlPerLitre: DIESEL_MDL_PER_LITRE,
  crewMdlPerHour: CREW_MDL_PER_HOUR,
}

/** Fuel, CO₂ and money for one round of collection that covers `trip.km` and takes `trip.minutes`. */
export function tripCost(trip: TripTotals, costs: CostInputs = DEFAULT_COSTS): TripCost {
  const fuelLitres = (trip.km * costs.fuelLitresPer100km) / 100
  const fuelMdl = fuelLitres * costs.dieselMdlPerLitre
  const crewMdl = (trip.minutes / 60) * costs.crewMdlPerHour
  return { fuelLitres, co2Kg: fuelLitres * costs.co2KgPerLitre, fuelMdl, crewMdl, totalMdl: fuelMdl + crewMdl }
}

export interface DistrictSavings {
  rounds: number
  kmSaved: number
  fuelLitresSaved: number
  co2KgSaved: number
  mdlSaved: number
  eurSaved: number
  /** Share of the baseline cost that is saved, 0…1. */
  share: number
}

/** What a better route plan saves in a year, when the same round is driven `roundsPerYear` times. */
export function districtSavings(baseline: TripTotals, better: TripTotals, roundsPerYear: number, costs: CostInputs = DEFAULT_COSTS): DistrictSavings {
  const before = tripCost(baseline, costs)
  const after = tripCost(better, costs)
  const rounds = Math.max(0, roundsPerYear)
  const mdlSaved = (before.totalMdl - after.totalMdl) * rounds
  return {
    rounds,
    kmSaved: (baseline.km - better.km) * rounds,
    fuelLitresSaved: (before.fuelLitres - after.fuelLitres) * rounds,
    co2KgSaved: (before.co2Kg - after.co2Kg) * rounds,
    mdlSaved,
    eurSaved: mdlSaved / MDL_PER_EUR,
    share: before.totalMdl > 0 ? 1 - after.totalMdl / before.totalMdl : 0,
  }
}

export interface SensorComparison {
  /** Route-order saving per container per year, in EUR. */
  routeSavingPerContainerEur: number
  /** Years for that saving to pay for one sensor, or null when it never does. */
  paybackYears: number | null
  /** What a sensor would have to save per container per year to pay back in `targetYears`. */
  neededPerYearEur: number
}

/**
 * A fair comparison with sensor-based platforms needs their real prices, which could not be found: the figure below is
 * an input to be replaced by a quote (hardware + connectivity + software, per container). This function only says
 * how much the route plan saves per container, and how that compares with the price the user enters.
 */
export function sensorComparison(savings: DistrictSavings, containers: number, sensorEurPerContainer: number, targetYears = 3): SensorComparison {
  const perContainer = containers > 0 ? savings.eurSaved / containers : 0
  return {
    routeSavingPerContainerEur: perContainer,
    paybackYears: perContainer > 0 ? sensorEurPerContainer / perContainer : null,
    neededPerYearEur: sensorEurPerContainer / Math.max(1, targetYears),
  }
}

// ---------------------------------------------------------------------------------------------
// A school that uses the swaps
// ---------------------------------------------------------------------------------------------

/** The three swaps that are easiest for a student to start with: bottle, shopping bag, cup. */
export const STARTER_SWAPS = ['bottle', 'bag', 'cup'] as const

export interface SchoolInput {
  students: number
  /** Share of students who adopt the starter swaps, 0…1. ASSUMPTION. */
  adoption: number
  /** Cost of disposing of a tonne of waste, EUR. ASSUMPTION; replace with the school's waste invoice. */
  disposalEurPerTonne: number
}

export const DEFAULT_SCHOOL: SchoolInput = { students: 1000, adoption: 0.3, disposalEurPerTonne: 40 }

export interface SchoolSavings {
  adopters: number
  plasticKgPerYear: number
  /** What the adopters stop spending on disposable items in a year, EUR (positive when the swaps pay back). */
  studentsEurPerYear: number
  /** What the adopters spend once on the reusable alternatives, EUR. */
  oneOffEur: number
  disposalEurPerYear: number
  /** Share of a typical student's yearly plastic footprint that the starter swaps remove, 0…1. */
  shareOfFootprint: number
}

export function schoolSavings(input: SchoolInput = DEFAULT_SCHOOL): SchoolSavings {
  const adopters = Math.round(Math.max(0, input.students) * Math.min(1, Math.max(0, input.adoption)))
  let kg = 0
  let spentOnDisposables = 0
  let oneOff = 0
  for (const id of STARTER_SWAPS) {
    const item = findSwap(id)
    if (!item) continue
    const perYear = defaultPerYear(item, TYPICAL_ANSWERS)
    kg += swapSavingKg(item, perYear)
    const money = swapMoney(item, perYear)
    spentOnDisposables += money.plasticCost
    oneOff += money.altCost
  }
  const typical = calcFootprint(TYPICAL_ANSWERS).totalKg
  return {
    adopters,
    plasticKgPerYear: kg * adopters,
    studentsEurPerYear: spentOnDisposables * adopters,
    oneOffEur: oneOff * adopters,
    disposalEurPerYear: ((kg * adopters) / 1000) * input.disposalEurPerTonne,
    shareOfFootprint: typical > 0 ? kg / typical : 0,
  }
}
