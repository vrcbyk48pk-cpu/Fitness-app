import { afterEach, describe, expect, it } from 'vitest'
import { basicFoodToProduct, unitFor } from './basicFoods'
import { setLanguage } from './i18n'
import type { BasicFood } from './nevo'
import type { Product } from './types'
import {
  amountText,
  amountToGrams,
  initialAmount,
  isLiquidOff,
  niceAmount,
  pickText,
  quickPicks,
  readQuantity,
  servingFromOff,
  servingOf,
  typicalAmount,
} from './units'

afterEach(() => setLanguage('en'))

const product = (extra: Partial<Product> = {}): Product => ({
  id: 'p',
  name: 'Test',
  kcal: 100,
  protein: 5,
  carbs: 10,
  fat: 3,
  source: 'custom',
  favourite: false,
  lastUsed: 1,
  lastGrams: 100,
  ...extra,
})

const egg: BasicFood = { code: 84, nl: 'Ei kippen- gekookt gem', en: 'Egg whole chicken av boiled', synonyms: '', kcal: 131, protein: 12.5, carbs: 0.3, fat: 9.3, fibre: 0, sugar: 0.3, salt: 0.35, liquid: false, icon: 'egg' }
const milk: BasicFood = { code: 286, nl: 'Melk halfvolle', en: 'Milk semi-skimmed', synonyms: '', kcal: 46, protein: 3.5, carbs: 4.7, fat: 1.5, liquid: true, icon: 'glass_of_milk' }
const rice: BasicFood = { code: 5, nl: 'Rijst witte rauw', en: 'Rice white raw', synonyms: '', kcal: 352, protein: 7, carbs: 78, fat: 1, liquid: false, icon: 'cooked_rice' }

describe('servings and pieces', () => {
  it('converts a number of servings or pieces to grams', () => {
    expect(amountToGrams({ mode: 'count', value: 2 }, { unit: 'egg', size: 55 })).toBe(110)
    expect(amountToGrams({ mode: 'count', value: 0.5 }, { unit: 'serving', size: 55 })).toBe(27.5)
    expect(amountToGrams({ mode: 'base', value: 80 }, { unit: 'egg', size: 55 })).toBe(80)
    expect(amountToGrams({ mode: 'count', value: 2 }, undefined)).toBe(2) // no serving: the number is grams
  })

  it('treats meal-prep portions as a serving', () => {
    expect(servingOf(product({ portionGrams: 280 }))).toEqual({ unit: 'portion', size: 280 })
    expect(servingOf(product({ serving: { unit: 'egg', size: 55 }, portionGrams: 280 }))).toEqual({ unit: 'egg', size: 55 })
    expect(servingOf(product())).toBeUndefined()
  })

  it('starts with one serving or piece when the food has one', () => {
    expect(initialAmount(product({ serving: { unit: 'serving', size: 55 } }))).toEqual({ mode: 'count', value: 1 })
    expect(initialAmount(product({ portionGrams: 280 }))).toEqual({ mode: 'count', value: 1 })
  })

  it('starts with what was used last time, in the same unit', () => {
    const eggs = product({ serving: { unit: 'egg', size: 55 } })
    expect(initialAmount({ ...eggs, lastUnit: 'egg', lastCount: 3, lastGrams: 165 })).toEqual({ mode: 'count', value: 3 })
    expect(initialAmount({ ...eggs, lastUnit: 'base', lastGrams: 60 })).toEqual({ mode: 'base', value: 60 })
    expect(initialAmount(product({ lastUnit: 'base', lastGrams: 40 }))).toEqual({ mode: 'base', value: 40 })
  })

  it('falls back to grams when the last unit no longer exists', () => {
    expect(initialAmount(product({ lastUnit: 'egg', lastCount: 2, lastGrams: 110 }))).toEqual({ mode: 'base', value: 110 })
  })
})

describe('quick picks', () => {
  it('depend on what is being counted', () => {
    expect(quickPicks(product({ serving: { unit: 'serving', size: 55 } }), 'count')).toEqual([0.5, 1, 2])
    expect(quickPicks(product({ serving: { unit: 'egg', size: 55 } }), 'count')).toEqual([1, 2, 3])
    expect(quickPicks(product({ portionGrams: 280 }), 'count')).toEqual([0.5, 1, 1.5, 2])
    expect(quickPicks(product({ serving: { unit: 'piece', size: 350 } }), 'count')).toEqual([0.5, 1, 2]) // a cucumber
  })

  it('offer a glass, a can and a bottle for drinks', () => {
    expect(quickPicks(product({ unit: 'ml' }), 'base')).toEqual([250, 330, 500])
  })

  it('offer grams around a sensible amount for the food', () => {
    expect(quickPicks(product(), 'base')).toEqual([50, 100, 150, 200])
    expect(quickPicks(product({ kcal: 900 }), 'base')).toEqual([5, 10, 15, 20]) // oil
    expect(quickPicks(product({ kcal: 600 }), 'base')).toEqual([15, 25, 40, 50]) // peanut butter
    expect(quickPicks(product({ serving: { unit: 'serving', size: 55 } }), 'base')).toEqual([30, 55, 85, 110])
  })

  it('never offers the old fixed 25/50/100/200/250 g row', () => {
    for (const p of [product(), product({ unit: 'ml' }), product({ kcal: 900 }), product({ serving: { unit: 'egg', size: 55 } })]) {
      expect(quickPicks(p, 'base')).not.toEqual([25, 50, 100, 200, 250])
    }
  })

  it('rounds to amounts people would type', () => {
    expect(niceAmount(27.5)).toBe(30)
    expect(niceAmount(82.5)).toBe(85)
    expect(niceAmount(137)).toBe(140)
    expect(niceAmount(7.4)).toBe(7)
    expect(niceAmount(0.2)).toBe(1)
  })

  it('show halves as ½', () => {
    expect(pickText(0.5, 'count', 'g')).toBe('½')
    expect(pickText(1.5, 'count', 'g')).toBe('1½')
    expect(pickText(2, 'count', 'g')).toBe('2')
    expect(pickText(250, 'base', 'ml')).toBe('250 ml')
  })
})

describe('typical amounts', () => {
  it('suits the food', () => {
    expect(typicalAmount(product({ serving: { unit: 'serving', size: 45 } }))).toBe(45)
    expect(typicalAmount(product({ unit: 'ml' }))).toBe(250)
    expect(typicalAmount(product({ kcal: 884 }))).toBe(10)
    expect(typicalAmount(product({ kcal: 620 }))).toBe(25)
    expect(typicalAmount(product({ kcal: 352 }))).toBe(100)
  })
})

describe('amount text', () => {
  it('shows grams, ml, and pieces', () => {
    expect(amountText({ grams: 80 })).toBe('80 g')
    expect(amountText({ grams: 250, unit: 'ml' })).toBe('250 ml')
    expect(amountText({ grams: 110, portions: 2, portionUnit: 'egg' })).toBe('2 eggs · 110 g')
    expect(amountText({ grams: 55, portions: 1, portionUnit: 'serving' })).toBe('1 serving · 55 g')
  })

  it('shows entries from before units existed as meal-prep portions', () => {
    expect(amountText({ grams: 280, portions: 1 })).toBe('1 portion · 280 g')
  })

  it('is in Dutch with Dutch numbers', () => {
    setLanguage('nl')
    expect(amountText({ grams: 110, portions: 2, portionUnit: 'egg' })).toBe('2 eieren · 110 g')
    expect(amountText({ grams: 82.5, portions: 1.5, portionUnit: 'piece' })).toBe('1,5 stuks · 82,5 g')
    expect(amountText({ grams: 330, unit: 'ml' })).toBe('330 ml')
  })
})

describe('Open Food Facts', () => {
  it('reads quantities in g, ml, cl and l', () => {
    expect(readQuantity('1 bar (55 g)')).toEqual({ value: 55, measure: 'g' })
    expect(readQuantity('330 ml')).toEqual({ value: 330, measure: 'ml' })
    expect(readQuantity('33 cl')).toEqual({ value: 330, measure: 'ml' })
    expect(readQuantity('1,5 l')).toEqual({ value: 1500, measure: 'ml' })
    expect(readQuantity('6 x 250 ml')).toEqual({ value: 250, measure: 'ml' })
    expect(readQuantity('1 kg')).toEqual({ value: 1000, measure: 'g' })
    expect(readQuantity('2 stuks')).toBeUndefined()
    expect(readQuantity(undefined)).toBeUndefined()
  })

  it('reads the serving size', () => {
    expect(servingFromOff({ serving_size: '1 bar (55 g)', serving_quantity: 55 })).toEqual({ unit: 'serving', size: 55, text: '1 bar (55 g)' })
    expect(servingFromOff({ serving_size: '1 reep (45g)' })).toEqual({ unit: 'serving', size: 45, text: '1 reep (45g)' })
    expect(servingFromOff({ serving_size: '250 ml', serving_quantity: '250' })).toEqual({ unit: 'serving', size: 250, text: '250 ml' })
    expect(servingFromOff({ serving_size: '' })).toBeUndefined()
    expect(servingFromOff({})).toBeUndefined()
    expect(servingFromOff({ serving_size: 'a handful' })).toBeUndefined()
    expect(servingFromOff({ serving_quantity: 5000 })).toBeUndefined()
  })

  it('recognises drinks by their quantity', () => {
    expect(isLiquidOff({ quantity: '1,5 l' })).toBe(true)
    expect(isLiquidOff({ quantity: '330 ml' })).toBe(true)
    expect(isLiquidOff({ product_quantity_unit: 'ml' })).toBe(true)
    expect(isLiquidOff({ quantity: '500 g' })).toBe(false)
    expect(isLiquidOff({ product_quantity_unit: 'g', quantity: '1 l' })).toBe(false) // the unit field wins
  })

  it('recognises drinks by "per 100 ml" or their category when there is no quantity', () => {
    expect(isLiquidOff({ nutrition_data_per: '100ml' })).toBe(true)
    expect(isLiquidOff({ categories_tags: ['en:beverages', 'en:sodas'] })).toBe(true)
    expect(isLiquidOff({ categories_tags: ['en:snacks'] })).toBe(false)
    expect(isLiquidOff({})).toBe(false)
  })

  it('does not mistake ground coffee or powders for drinks', () => {
    expect(isLiquidOff({ categories_tags: ['en:beverages', 'en:hot-beverages', 'en:coffees'] })).toBe(false)
    expect(isLiquidOff({ categories_tags: ['en:beverages', 'en:instant-beverages'] })).toBe(false)
    expect(isLiquidOff({ quantity: '250 g', categories_tags: ['en:beverages'] })).toBe(false)
  })
})

describe('basic foods as products', () => {
  it('gives countable foods their natural unit', () => {
    expect(unitFor('Ei kippen- gekookt gem')).toEqual({ unit: 'egg', size: 55 })
    expect(unitFor('Banaan')).toEqual({ unit: 'piece', size: 120 })
    expect(unitFor('Komkommer m schil rauw')?.unit).toBe('piece')
    expect(unitFor('Kipfilet rauw')).toEqual({ unit: 'fillet', size: 150 })
    expect(unitFor('Tarwebrood volkoren gem v fijn en grof')).toEqual({ unit: 'slice', size: 35 })
    expect(unitFor('Tomaat kers- rauw')?.size).toBe(10)
    expect(unitFor('Kaas Goudse 48+ belegen')).toEqual({ unit: 'slice', size: 20 })
  })

  it('leaves foods you weigh in grams', () => {
    expect(unitFor('Rijst witte rauw')).toBeUndefined()
    expect(unitFor('Vlokken haver-')).toBeUndefined()
    expect(unitFor('Komkommer gekookt')).toBeUndefined()
    expect(unitFor('Eiersalade')).toBeUndefined()
  })

  it('defaults an egg to 1 egg, and rice to 100 g', () => {
    expect(initialAmount(basicFoodToProduct(egg, 'en'))).toEqual({ mode: 'count', value: 1 })
    expect(initialAmount(basicFoodToProduct(rice, 'en'))).toEqual({ mode: 'base', value: 100 })
  })

  it('measures drinks in ml, starting with a glass', () => {
    const p = basicFoodToProduct(milk, 'nl')
    expect(p.unit).toBe('ml')
    expect(initialAmount(p)).toEqual({ mode: 'base', value: 250 })
    expect(amountText({ grams: 250, unit: p.unit })).toBe('250 ml')
  })

  it('is named in the current language and keeps your star and last amount', () => {
    expect(basicFoodToProduct(egg, 'nl').name).toBe('Ei kippen- gekookt gem')
    expect(basicFoodToProduct(egg, 'en').name).toBe('Egg whole chicken av boiled')
    const saved = basicFoodToProduct(egg, 'nl', product({ id: 'nevo-84', favourite: true, lastUsed: 99, lastGrams: 165, lastUnit: 'egg', lastCount: 3 }))
    expect(saved.favourite).toBe(true)
    expect(saved.lastUsed).toBe(99)
    expect(initialAmount(saved)).toEqual({ mode: 'count', value: 3 })
  })

  it('is not in Recent until it is logged', () => {
    expect(basicFoodToProduct(egg, 'en').lastUsed).toBe(0)
    expect(basicFoodToProduct(egg, 'en').id).toBe('nevo-84')
    expect(basicFoodToProduct(egg, 'en').source).toBe('nevo')
  })
})
