import { describe, expect, it } from 'vitest'
import { DEFAULT_COSTS, DEFAULT_SCHOOL, districtSavings, MDL_PER_EUR, schoolSavings, sensorComparison, STARTER_SWAPS, tripCost } from './routeEconomics'
import { defaultPerYear, findSwap, swapMoney, swapSavingKg } from './swaps'
import { TYPICAL_ANSWERS } from './footprint'

const costs = { fuelLitresPer100km: 50, co2KgPerLitre: 2.5, dieselMdlPerLitre: 20, crewMdlPerHour: 100 }

describe('tripCost', () => {
  it('turns kilometres and minutes into litres, CO₂ and money', () => {
    const cost = tripCost({ km: 200, minutes: 120 }, costs)
    expect(cost.fuelLitres).toBeCloseTo(100)
    expect(cost.co2Kg).toBeCloseTo(250)
    expect(cost.fuelMdl).toBeCloseTo(2000)
    expect(cost.crewMdl).toBeCloseTo(200)
    expect(cost.totalMdl).toBeCloseTo(2200)
  })

  it('costs nothing when nothing is driven', () => {
    expect(tripCost({ km: 0, minutes: 0 }).totalMdl).toBe(0)
  })

  it('uses the documented defaults when none are given', () => {
    expect(tripCost({ km: 100, minutes: 0 }).fuelLitres).toBeCloseTo((100 * DEFAULT_COSTS.fuelLitresPer100km) / 100)
  })
})

describe('districtSavings', () => {
  const baseline = { km: 300, minutes: 600 }
  const better = { km: 240, minutes: 500 }

  it('multiplies the saving of one round by the rounds in a year', () => {
    const saved = districtSavings(baseline, better, 100, costs)
    expect(saved.kmSaved).toBeCloseTo(6000)
    expect(saved.fuelLitresSaved).toBeCloseTo((60 * 50) / 100 * 100)
    expect(saved.co2KgSaved).toBeCloseTo(saved.fuelLitresSaved * 2.5)
    // fuel 60 km → 30 L → 600 MDL; time 100 min → 166.67 MDL; per round 766.67; ×100
    expect(saved.mdlSaved).toBeCloseTo(76666.67, 1)
    expect(saved.eurSaved).toBeCloseTo(76666.67 / MDL_PER_EUR, 1)
  })

  it('reports the share of the baseline cost that is saved', () => {
    const saved = districtSavings(baseline, better, 1, costs)
    const before = tripCost(baseline, costs).totalMdl
    const after = tripCost(better, costs).totalMdl
    expect(saved.share).toBeCloseTo(1 - after / before)
  })

  it('saves nothing for identical plans and never uses negative rounds', () => {
    expect(districtSavings(baseline, baseline, 52, costs).mdlSaved).toBe(0)
    expect(districtSavings(baseline, better, -5, costs).mdlSaved).toBe(0)
  })

  it('is negative when the "better" plan is longer', () => {
    expect(districtSavings(better, baseline, 10, costs).mdlSaved).toBeLessThan(0)
  })
})

describe('sensorComparison', () => {
  const savings = districtSavings({ km: 300, minutes: 600 }, { km: 240, minutes: 500 }, 100, costs)

  it('divides the yearly route saving over the containers and compares it with the price of a sensor', () => {
    const result = sensorComparison(savings, 100, 350)
    expect(result.routeSavingPerContainerEur).toBeCloseTo(savings.eurSaved / 100)
    expect(result.paybackYears).toBeCloseTo(350 / (savings.eurSaved / 100))
    expect(result.neededPerYearEur).toBeCloseTo(350 / 3)
  })

  it('has no payback when the plan saves nothing, and survives zero containers', () => {
    expect(sensorComparison(districtSavings({ km: 1, minutes: 1 }, { km: 1, minutes: 1 }, 5, costs), 10, 350).paybackYears).toBeNull()
    expect(sensorComparison(savings, 0, 350).routeSavingPerContainerEur).toBe(0)
  })
})

describe('schoolSavings', () => {
  it('adds up the starter swaps of the app for the students who adopt them', () => {
    const result = schoolSavings({ students: 1000, adoption: 0.3, disposalEurPerTonne: 40 })
    let kg = 0
    let spent = 0
    let oneOff = 0
    for (const id of STARTER_SWAPS) {
      const item = findSwap(id)!
      const perYear = defaultPerYear(item, TYPICAL_ANSWERS)
      kg += swapSavingKg(item, perYear)
      spent += swapMoney(item, perYear).plasticCost
      oneOff += swapMoney(item, perYear).altCost
    }
    expect(result.adopters).toBe(300)
    expect(result.plasticKgPerYear).toBeCloseTo(kg * 300, 6)
    expect(result.studentsEurPerYear).toBeCloseTo(spent * 300, 6)
    expect(result.oneOffEur).toBeCloseTo(oneOff * 300, 6)
    expect(result.disposalEurPerYear).toBeCloseTo((kg * 300 / 1000) * 40, 6)
  })

  it('scales with the number of students and the adoption share, and clamps nonsense', () => {
    const base = schoolSavings({ ...DEFAULT_SCHOOL, students: 1000, adoption: 0.2 })
    expect(schoolSavings({ ...DEFAULT_SCHOOL, students: 2000, adoption: 0.2 }).plasticKgPerYear).toBeCloseTo(base.plasticKgPerYear * 2, 6)
    expect(schoolSavings({ ...DEFAULT_SCHOOL, students: 1000, adoption: 5 }).adopters).toBe(1000)
    expect(schoolSavings({ ...DEFAULT_SCHOOL, students: 1000, adoption: -1 }).adopters).toBe(0)
    expect(schoolSavings({ ...DEFAULT_SCHOOL, students: -10, adoption: 0.5 }).plasticKgPerYear).toBe(0)
  })

  it('says what share of a typical student footprint the starter swaps remove', () => {
    const { shareOfFootprint } = schoolSavings()
    expect(shareOfFootprint).toBeGreaterThan(0)
    expect(shareOfFootprint).toBeLessThan(1)
  })
})
