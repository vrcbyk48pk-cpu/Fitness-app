import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { expandFood, isLiquidFood, nevoNumber, parseNevo, readLegend } from './nevo'

const FOODS = readFileSync('data/nevo/NEVO2025_v9.0.csv', 'utf8')
const LEGEND = readFileSync('data/nevo/NEVO2025_v9.0_Nutrienten_Nutrients.csv', 'utf8')
const all = parseNevo(FOODS, LEGEND).map(expandFood)
const byCode = (code: number) => all.find((f) => f.code === code)!

// A tiny file in the same format, to test the parser on its own.
const SAMPLE_LEGEND = [
  '"Voedingsstofgroep"|"Component group"|"Nutrient-code"|"Voedingsstof"|"Component"|"Eenheid/Unit"',
  'E|E|ENERCC| Energie kcal | Energy kcal |kcal',
  'E|E|PROT| Eiwit totaal| Protein total|g',
  'E|E|FAT| Vet totaal| Fat total|g',
  'E|E|CHO| Koolhydraten beschikbaar| Carbohydrate available|g',
  'E|E|FIBT| Voedingsvezel totaal| Fibre dietary total|g',
  'K|K|SUGAR| Mono en disachariden totaal| Sugars total|g',
  'A|A|NA| Natrium| Sodium|mg',
].join('\r\n')
const SAMPLE_HEADER =
  '"NEVO-versie/NEVO-version"|"Voedingsmiddelgroep"|"Food group"|"NEVO-code"|"Voedingsmiddelnaam/Dutch food name"|"Engelse naam/Food name"|"Synoniem"|"Hoeveelheid/Quantity"|"ENERCC (kcal)"|"PROT (g)"|"FAT (g)"|"CHO (g)"|"SUGAR (g)"|"FIBT (g)"|"NA (mg)"'

describe('NEVO parsing', () => {
  it('reads the pipe-separated format with decimal commas', () => {
    const rows = parseNevo(
      [SAMPLE_HEADER, 'NEVO 2025|Eieren|Eggs|84|Ei kippen- gekookt gem|Egg whole chicken av boiled|Kippeneieren gekookt|per 100g|131|12,5|9,3|0,3|0,3|0|140'].join('\r\n'),
      SAMPLE_LEGEND,
    )
    expect(rows).toEqual([[84, 'Ei kippen- gekookt gem', 'Egg whole chicken av boiled', 'Kippeneieren gekookt', 131, 12.5, 0.3, 9.3, 0, 0.3, 0.35, 0, '']])
  })

  it('turns decimal commas into numbers and empty cells into null', () => {
    expect(nevoNumber('12,5')).toBe(12.5)
    expect(nevoNumber('0')).toBe(0)
    expect(nevoNumber('')).toBeNull()
    expect(nevoNumber('  ')).toBeNull()
  })

  it('keeps unknown fibre, sugar and salt unknown instead of zero', () => {
    const [row] = parseNevo([SAMPLE_HEADER, 'x|Fruit|Fruits|1|Test|Test||per 100g|50|1|0|10|||'].join('\n'), SAMPLE_LEGEND)
    const food = expandFood(row)
    expect(food.fibre).toBeUndefined()
    expect(food.sugar).toBeUndefined()
    expect(food.salt).toBeUndefined()
  })

  it('checks the units in the legend', () => {
    expect(() => readLegend(SAMPLE_LEGEND.replace('|NA| Natrium| Sodium|mg', '|NA| Natrium| Sodium|g'))).toThrow('NA is in g')
    expect(() => readLegend(SAMPLE_LEGEND.replace(/\r\nA\|A\|NA.*$/, ''))).toThrow('NA is missing')
  })

  it('stops when a column is missing', () => {
    expect(() => parseNevo(SAMPLE_HEADER.replace('|"FIBT (g)"', ''), SAMPLE_LEGEND)).toThrow('FIBT (g)')
  })
})

describe('the real NEVO 2025/9.0 file', () => {
  it('has every food', () => {
    expect(all).toHaveLength(2328)
    expect(new Set(all.map((f) => f.code)).size).toBe(2328)
  })

  it('reads a boiled egg correctly', () => {
    const egg = byCode(84)
    expect(egg.nl).toBe('Ei kippen- gekookt gem')
    expect(egg.en).toBe('Egg whole chicken av boiled')
    expect(egg.kcal).toBeGreaterThan(120)
    expect(egg.kcal).toBeLessThan(150)
    expect(egg.protein).toBeGreaterThan(11)
    expect(egg.liquid).toBe(false)
  })

  it('takes the values unchanged, and salt as sodium × 2.5', () => {
    // White rice raw: 352 kcal, 7 g protein, 78 g carbs, 1 g fat, 1,3 g fibre, 2 mg sodium in the file.
    const rice = byCode(5)
    expect([rice.kcal, rice.protein, rice.carbs, rice.fat, rice.fibre]).toEqual([352, 7, 78, 1, 1.3])
    expect(rice.salt).toBe(0.005)
  })

  it('has sensible values everywhere', () => {
    for (const f of all) {
      expect(f.kcal, f.nl).toBeGreaterThanOrEqual(0)
      expect(f.kcal, f.nl).toBeLessThanOrEqual(900)
      expect(f.protein + f.carbs + f.fat, f.nl).toBeLessThanOrEqual(101)
      expect(f.nl.length, String(f.code)).toBeGreaterThan(0)
    }
  })

  it('marks drinks and soups as liquids, and the rest not', () => {
    const liquid = (name: string) => all.find((f) => f.nl === name)!.liquid
    for (const name of ['Melk halfvolle', 'Sap sinaasappel- gepasteuriseerd', 'Water gem', 'Bier pils', 'Wijn rode', 'Drink haver- z suiker', 'Yoghurtdrank', 'Soep tomaten- m vermicelli', 'Koffie bereid']) {
      expect(liquid(name), name).toBe(true)
    }
    for (const name of ['Ei kippen- gekookt gem', 'Vlokken haver-', 'Koffie oplos- poeder', 'Melkpoeder magere', 'Yoghurt volle', 'Olie olijf-', 'Bouillon geconcentreerd m groente of vlees pot', 'Melk gecondenseerde m suiker']) {
      expect(liquid(name), name).toBe(false)
    }
    // Infant formula is given per 100 ml.
    expect(isLiquidFood('Foods for special nutritional use', 'Zuigelingenvoeding X', 'per 100ml')).toBe(true)
  })
})
