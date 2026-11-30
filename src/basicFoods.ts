// The built-in table of basic foods (NEVO, RIVM): loading it, and turning a food into a product.
import type { BasicFood, CompactFood } from './nevo'
import { expandFood } from './nevo'
import type { Product, Serving } from './types'
import { typicalAmount } from './units'

// ---------- Natural units ----------

// Foods you usually count rather than weigh, with the typical weight (edible part) of one.
// Matched against the Dutch NEVO name; the first rule that matches wins.
// Sizes follow common Dutch portion sizes (Voedingscentrum) and are rounded.
const UNIT_RULES: { match: RegExp; serving: Serving }[] = [
  { match: /^Ei kippen- /, serving: { unit: 'egg', size: 55 } },
  // Bread: one slice. Rolls, crispbread and crackers: one piece.
  { match: /broodje|bol(\b| )|^Tarwekrentenbol|^Croissant|^Brioche|pita/i, serving: { unit: 'piece', size: 60 } },
  { match: /^(Tarwe|Rogge|Meergranen|Glutenvrij ).*brood|^Roggebrood|^Brood/i, serving: { unit: 'slice', size: 35 } },
  { match: /^Beschuit/, serving: { unit: 'piece', size: 10 } },
  { match: /^Knackebrod/, serving: { unit: 'piece', size: 12 } },
  { match: /^Cracker|^Toast Melba/, serving: { unit: 'piece', size: 8 } },
  { match: /^Wafel (rijst|mais)-/, serving: { unit: 'piece', size: 8 } },
  { match: /^Wrap\/tortilla/, serving: { unit: 'piece', size: 60 } },
  // Cheese and cold cuts: one slice.
  { match: /^Kaas (Goudse|Edammer|Leerdammer|Maasdammer|Old Amsterdam|komijne-|rauwmelkse|Emmentaler|Gruyere|Cheddar|gaten-|\d\d\+)/, serving: { unit: 'slice', size: 20 } },
  { match: /^(Kipfilet|Kalkoenfilet) \(vleeswaar\)|^Ham (achter|schouder|been)-/, serving: { unit: 'slice', size: 15 } },
  { match: /^Kipfilet (rauw|bereid)$/, serving: { unit: 'fillet', size: 150 } },
  // Fruit
  { match: /^Banaan$/, serving: { unit: 'piece', size: 120 } },
  { match: /^Appel [mz] schil/, serving: { unit: 'piece', size: 135 } },
  { match: /^Peer [mz] schil/, serving: { unit: 'piece', size: 150 } },
  { match: /^Sinaasappel$/, serving: { unit: 'piece', size: 140 } },
  { match: /^Mandarijn$/, serving: { unit: 'piece', size: 60 } },
  { match: /^Kiwi /, serving: { unit: 'piece', size: 75 } },
  { match: /^(Perzik [mz] schil|Nectarine)$/, serving: { unit: 'piece', size: 120 } },
  { match: /^Avocado$/, serving: { unit: 'piece', size: 140 } },
  // Vegetables
  { match: /^Komkommer [mz] schil rauw/, serving: { unit: 'piece', size: 350 } },
  { match: /^Tomaat kers-/, serving: { unit: 'piece', size: 10 } },
  { match: /^Tomaat vlees-/, serving: { unit: 'piece', size: 200 } },
  { match: /^Tomaat (gewoon|tros-|rauw gem)/, serving: { unit: 'piece', size: 100 } },
  { match: /^Paprika (groene|rode|gele|oranje) rauw|^Paprika rauw gem/, serving: { unit: 'piece', size: 150 } },
  { match: /^Wortel (rauw gem|winterpeen rauw)/, serving: { unit: 'piece', size: 60 } },
  { match: /^Ui (rauw|rode rauw)/, serving: { unit: 'piece', size: 80 } },
  { match: /^Courgette rauw/, serving: { unit: 'piece', size: 300 } },
  { match: /^Aardappelen (rauw|nieuwe rauw|oude rauw|z schil gekookt gem)/, serving: { unit: 'piece', size: 70 } },
]

export function unitFor(nlName: string): Serving | undefined {
  return UNIT_RULES.find((rule) => rule.match.test(nlName))?.serving
}

// ---------- Loading ----------

let cache: Promise<BasicFood[]> | null = null

// The table is a separate file of the app (about 300 KB, 70 KB zipped), loaded on the first search.
// It is part of the app's offline files, so it also works without internet.
export function loadBasicFoods(): Promise<BasicFood[]> {
  cache ??= import('virtual:nevo').then((module) => (module.default as CompactFood[]).map(expandFood))
  return cache
}

// ---------- Basic food -> product ----------

export const basicProductId = (code: number) => `nevo-${code}`

// The product for a basic food, named in the current language. When it was saved before,
// the saved one keeps its favourite star and last amount.
export function basicFoodToProduct(food: BasicFood, language: 'en' | 'nl', existing?: Product): Product {
  const serving = unitFor(food.nl)
  const product: Product = {
    id: basicProductId(food.code),
    name: language === 'nl' ? food.nl : food.en,
    kcal: food.kcal,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
    fibre: food.fibre,
    sugar: food.sugar,
    salt: food.salt,
    icon: food.icon || undefined,
    unit: food.liquid ? 'ml' : undefined,
    serving,
    source: 'nevo',
    favourite: false,
    lastUsed: 0, // not in Recent until it is logged
    lastGrams: 0,
  }
  product.lastGrams = typicalAmount(product)
  if (!existing) return product
  return {
    ...product,
    favourite: existing.favourite,
    lastUsed: existing.lastUsed,
    lastGrams: existing.lastGrams,
    lastUnit: existing.lastUnit,
    lastCount: existing.lastCount,
  }
}
