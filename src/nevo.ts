// Reads the NEVO food table (RIVM) and turns it into a compact list for the app.
// This file runs at build time (from vite.config.ts) and in the tests, so it uses no browser
// features and imports nothing.
//
// The NEVO files use "|" between columns, a comma as decimal mark ("12,5") and Windows line endings.
// The legend file lists every nutrient code with its name and unit; we use it to find and check
// the columns we need, instead of trusting column positions.

// The nutrients we take, with the unit the legend must report for them.
const NEEDED = {
  ENERCC: 'kcal', // energy
  PROT: 'g', // protein total
  CHO: 'g', // carbohydrate available
  FAT: 'g', // fat total
  FIBT: 'g', // dietary fibre total
  SUGAR: 'g', // sugars total (mono- and disaccharides)
  NA: 'mg', // sodium; salt = sodium × 2.5, as on EU food labels
} as const

type Code = keyof typeof NEEDED

// One basic food, as it is stored in the app bundle (an array keeps the file small):
// [NEVO code, Dutch name, English name, synonyms, kcal, protein, carbs, fat, fibre, sugar, salt, liquid, icon]
// All values are per 100 g (or per 100 ml for liquids). null = not known.
export type CompactFood = [
  number,
  string,
  string,
  string,
  number,
  number,
  number,
  number,
  number | null,
  number | null,
  number | null,
  0 | 1,
  string, // the food icon (see foodIcons.ts), '' when none was chosen
]

export interface BasicFood {
  code: number
  nl: string
  en: string
  synonyms: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  fibre?: number
  sugar?: number
  salt?: number
  liquid: boolean // measured in ml in the app
  icon: string // the food icon (see foodIcons.ts)
}

// Splits one line into cells. NEVO puts every header in quotes and the values without.
function cells(line: string): string[] {
  return line.split('|').map((cell) => cell.trim().replace(/^"(.*)"$/, '$1').trim())
}

function lines(text: string): string[] {
  return text
    .replace(/^﻿/, '') // a byte order mark at the very start
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
}

// "12,5" -> 12.5, "" -> null
export function nevoNumber(value: string): number | null {
  const text = value.trim().replace(',', '.')
  if (text === '') return null
  const n = Number(text)
  return Number.isFinite(n) ? n : null
}

// Reads the legend and checks that every nutrient we need is there with the expected unit.
export function readLegend(legendText: string): Map<Code, string> {
  const units = new Map<Code, string>()
  for (const line of lines(legendText).slice(1)) {
    const [, , code, , , unit] = cells(line)
    if (code in NEEDED) units.set(code as Code, unit)
  }
  for (const [code, unit] of Object.entries(NEEDED) as [Code, string][]) {
    if (!units.has(code)) throw new Error(`NEVO legend: nutrient ${code} is missing`)
    if (units.get(code) !== unit) throw new Error(`NEVO legend: ${code} is in ${units.get(code)}, expected ${unit}`)
  }
  return units
}

// Which basic foods are drinks or soups, so the app measures them in ml.
// NEVO gives most drinks per 100 g (only infant formula per 100 ml), so the food group decides.
// One ml is treated as one gram.
export function isLiquidFood(group: string, name: string, quantity: string): boolean {
  if (/100\s*ml/i.test(quantity)) return true
  if (/poeder|geconcentreerd|gedroogd/i.test(name)) return false // powders and concentrates are not drunk as such
  if (group === 'Non-alcoholic beverages' || group === 'Alcoholic beverages' || group === 'Soups') return true
  if (group === 'Milk and milk products') {
    return /^(Melk |Melk$|Melkdrank|Yoghurtdrank|Kefir|Drinkontbijt|Zuiveldrank)/.test(name) && !/gecondenseerde/.test(name)
  }
  if (group === 'Meat substitutes and dairy substitutes') return /^Drink /.test(name)
  return false
}

// Parses both NEVO files into the compact list. iconOf picks each food's icon from its group and names.
export function parseNevo(
  foodsText: string,
  legendText: string,
  iconOf: (group: string, nl: string, en: string) => string = () => '',
): CompactFood[] {
  const legend = readLegend(legendText)
  const [headerLine, ...rows] = lines(foodsText)
  const header = cells(headerLine)

  // Finds a column by the start of its header: "NEVO-code", "ENERCC (kcal)", ...
  const column = (start: string) => {
    const index = header.findIndex((h) => h === start || h.startsWith(start + ' ') || h.startsWith(start + '/'))
    if (index === -1) throw new Error(`NEVO file: column "${start}" is missing`)
    return index
  }
  const col = {
    group: column('Food group'),
    code: column('NEVO-code'),
    nl: column('Voedingsmiddelnaam'),
    en: column('Engelse naam'),
    synonyms: column('Synoniem'),
    quantity: column('Hoeveelheid'),
  }
  // The nutrient columns are named "<code> (<unit>)", and the unit must match the legend.
  const nutrient = Object.fromEntries(
    (Object.keys(NEEDED) as Code[]).map((code) => [code, column(`${code} (${legend.get(code)})`)]),
  ) as Record<Code, number>

  return rows.map((line, i) => {
    const row = cells(line)
    const value = (code: Code) => nevoNumber(row[nutrient[code]] ?? '')
    const kcal = value('ENERCC')
    if (kcal === null) throw new Error(`NEVO file: row ${i + 2} has no energy value`)
    const sodium = value('NA')
    // Rounded to 2 decimals (salt to 3), which is more precise than any label.
    const round = (n: number | null, decimals = 2) => (n === null ? null : Math.round(n * 10 ** decimals) / 10 ** decimals)
    return [
      Number(row[col.code]),
      row[col.nl],
      row[col.en],
      row[col.synonyms] ?? '',
      kcal,
      value('PROT') ?? 0,
      value('CHO') ?? 0,
      value('FAT') ?? 0,
      round(value('FIBT')),
      round(value('SUGAR')),
      sodium === null ? null : round((sodium * 2.5) / 1000, 3),
      isLiquidFood(row[col.group], row[col.nl], row[col.quantity]) ? 1 : 0,
      iconOf(row[col.group], row[col.nl], row[col.en]),
    ]
  })
}

// Turns a compact row back into a readable object.
export function expandFood(row: CompactFood): BasicFood {
  const [code, nl, en, synonyms, kcal, protein, carbs, fat, fibre, sugar, salt, liquid, icon] = row
  return {
    code,
    nl,
    en,
    synonyms,
    kcal,
    protein,
    carbs,
    fat,
    fibre: fibre ?? undefined,
    sugar: sugar ?? undefined,
    salt: salt ?? undefined,
    liquid: liquid === 1,
    icon: icon ?? '',
  }
}

// The required source line, shown wherever NEVO data appears.
export const NEVO_VERSION = '2025/9.0'
