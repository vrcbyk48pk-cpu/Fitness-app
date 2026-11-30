// Amounts: grams or millilitres, and countable units such as servings, eggs and slices.
// Pure functions, unit-tested in units.test.ts.
import { fixed, num, t, tn } from './i18n'
import type { Measure, Product, Serving, UnitKey } from './types'

// A product's serving or natural unit, if it has one: "1 serving = 55 g", "1 egg = 55 g".
// Meal preps divided into portions store this as portionGrams.
export function servingOf(product: Pick<Product, 'serving' | 'portionGrams'>): Serving | undefined {
  if (product.serving) return product.serving
  if (product.portionGrams) return { unit: 'portion', size: product.portionGrams }
  return undefined
}

export function measureOf(item: { unit?: Measure }): Measure {
  return item.unit === 'ml' ? 'ml' : 'g'
}

// ---------- Amount chosen in the amount picker ----------

// "count" = a number of servings or pieces; "base" = grams or millilitres.
export interface Amount {
  mode: 'count' | 'base'
  value: number
}

// The amount in grams (or ml) that an Amount stands for.
export function amountToGrams(amount: Amount, serving: Serving | undefined): number {
  return amount.mode === 'count' && serving ? amount.value * serving.size : amount.value
}

// A sensible amount for a product you have never logged.
export function typicalAmount(product: Pick<Product, 'unit' | 'kcal' | 'serving' | 'portionGrams'>): number {
  const serving = servingOf(product)
  if (serving) return serving.size
  if (product.unit === 'ml') return 250 // a glass
  if (product.kcal >= 700) return 10 // oils and butter
  if (product.kcal >= 500) return 25 // nuts, peanut butter, chocolate
  return 100
}

// What the amount picker starts with: what you used last time for this product,
// otherwise one serving or piece when there is one, otherwise a typical amount.
export function initialAmount(product: Product): Amount {
  const serving = servingOf(product)
  if (product.lastUnit === 'base') return { mode: 'base', value: product.lastGrams }
  if (serving && product.lastUnit === serving.unit && product.lastCount) return { mode: 'count', value: product.lastCount }
  if (serving) return { mode: 'count', value: 1 }
  return { mode: 'base', value: product.lastGrams || typicalAmount(product) }
}

// Rounds to an amount people would type: whole grams below 10, steps of 5 up to 100, then 10.
export function niceAmount(value: number): number {
  const step = value >= 100 ? 10 : value >= 10 ? 5 : 1
  return Math.max(step, Math.round(value / step) * step)
}

// The quick-pick buttons under the amount input. They depend on what is being counted.
export function quickPicks(product: Pick<Product, 'unit' | 'kcal' | 'serving' | 'portionGrams'>, mode: Amount['mode']): number[] {
  const serving = servingOf(product)
  if (mode === 'count' && serving) {
    if (serving.unit === 'serving') return [0.5, 1, 2]
    if (serving.unit === 'portion') return [0.5, 1, 1.5, 2]
    // Eggs, slices, pieces, fillets. Half of a big one (a cucumber, a fillet) is common; three is not.
    return serving.size >= 150 ? [0.5, 1, 2] : [1, 2, 3]
  }
  if (product.unit === 'ml') return [250, 330, 500] // a glass, a can, a bottle
  // Grams: around the typical amount for this food.
  const base = typicalAmount(product)
  const picks = [0.5, 1, 1.5, 2].map((factor) => (factor === 1 ? base : niceAmount(base * factor)))
  return [...new Set(picks)]
}

// ---------- Text ----------

// "250 ml" or "55 g"
export function measureText(value: number, measure: Measure): string {
  return `${num(value, 1)} ${measure}`
}

// "2 eggs", "1 serving", "½ portion"
export function countText(count: number, unit: UnitKey): string {
  return tn(`unit.${unit}`, count)
}

// How an entry (or saved meal item, or ingredient) was measured:
// "2 eggs · 110 g", "1 serving · 55 g", "250 ml", "80 g".
export function amountText(item: { grams: number; unit?: Measure; portions?: number; portionUnit?: UnitKey }): string {
  const base = measureText(item.grams, measureOf(item))
  if (item.portions === undefined) return base
  // Entries from before units existed only had meal-prep portions.
  return `${countText(item.portions, item.portionUnit ?? 'portion')} · ${base}`
}

// The label for the unit switch: "Eggs", "Servings", "Grams", "ml".
export function unitSwitchLabel(unit: UnitKey | Measure): string {
  return t(`unitName.${unit}`)
}

// "Per 100 g" or "Per 100 ml"
export function per100Text(measure: Measure): string {
  return t(measure === 'ml' ? 'common.per100ml' : 'common.per100g')
}

// A quick pick as text: "½", "1½", "250 ml", "55 g".
export function pickText(value: number, mode: Amount['mode'], measure: Measure): string {
  if (mode === 'base') return measureText(value, measure)
  const whole = Math.floor(value)
  const half = value - whole === 0.5
  if (half) return `${whole === 0 ? '' : whole}½`
  return fixed(value, Number.isInteger(value) ? 0 : 1)
}

// ---------- Open Food Facts ----------

// Liquid units and how many ml they are.
const ML_FACTOR: Record<string, number> = { ml: 1, cl: 10, dl: 100, l: 1000, liter: 1000, litre: 1000, ltr: 1000 }
const G_FACTOR: Record<string, number> = { g: 1, gr: 1, gram: 1, grams: 1, kg: 1000 }

// Finds the last "<number> <unit>" in a text: "1 bar (55 g)" -> 55 g, "33 cl" -> 330 ml.
export function readQuantity(text: string | undefined): { value: number; measure: Measure } | undefined {
  if (!text) return undefined
  const matches = [...text.toLowerCase().matchAll(/(\d+(?:[.,]\d+)?)\s*(ml|cl|dl|ltr|liter|litre|l|kg|grams|gram|gr|g)\b/g)]
  const last = matches[matches.length - 1]
  if (!last) return undefined
  const value = Number(last[1].replace(',', '.'))
  const unit = last[2]
  if (unit in ML_FACTOR) return { value: value * ML_FACTOR[unit], measure: 'ml' }
  return { value: value * G_FACTOR[unit], measure: 'g' }
}

// Category tags that are drinks. Only used when the product says nothing about its own quantity.
const DRINK_TAGS = [
  'en:beverages',
  'en:waters',
  'en:sodas',
  'en:soft-drinks',
  'en:carbonated-drinks',
  'en:juices',
  'en:fruit-juices',
  'en:milks',
  'en:plant-based-milks',
  'en:dairy-drinks',
  'en:drinkable-yogurts',
  'en:beers',
  'en:wines',
  'en:energy-drinks',
  'en:iced-teas',
]

// Is this Open Food Facts product a liquid? The product's own quantity decides first
// ("1,5 l" or "500 g"), then how its nutrition is given ("per 100 ml"), then its categories.
export function isLiquidOff(p: {
  product_quantity_unit?: string
  quantity?: string
  nutrition_data_per?: string
  serving_quantity_unit?: string
  categories_tags?: string[]
}): boolean {
  const unit = p.product_quantity_unit?.toLowerCase()
  if (unit === 'ml' || unit === 'l' || unit === 'cl') return true
  if (unit === 'g' || unit === 'kg') return false
  const quantity = readQuantity(p.quantity)
  if (quantity) return quantity.measure === 'ml'
  if (/ml/i.test(p.nutrition_data_per ?? '')) return true
  if (p.serving_quantity_unit?.toLowerCase() === 'ml') return true
  const tags = p.categories_tags ?? []
  // Dry products sit under "beverages" too (ground coffee, tea, powders).
  if (tags.some((tag) => /powder|instant|coffees$|teas$|preparation/.test(tag))) return false
  return tags.some((tag) => DRINK_TAGS.includes(tag))
}

// The serving of an Open Food Facts product, e.g. "1 bar (55 g)" -> 55 g. Undefined when unknown.
export function servingFromOff(p: { serving_size?: string; serving_quantity?: number | string }): Serving | undefined {
  const text = p.serving_size?.trim() || undefined
  let size = Number(p.serving_quantity)
  if (!(size > 0)) size = readQuantity(text)?.value ?? NaN
  // Ignore nonsense: no size, or a "serving" the size of a whole crate.
  if (!(size > 0) || size > 2000) return undefined
  return { unit: 'serving', size: Math.round(size * 10) / 10, text }
}
