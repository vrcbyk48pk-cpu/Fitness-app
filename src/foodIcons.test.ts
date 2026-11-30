import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FOOD_ICONS, NEUTRAL_ICON, NEVO_GROUP_ICONS, iconForText, isFoodIcon, nevoIcon, productIcon } from './foodIcons'
import { expandFood, parseNevo } from './nevo'

const FOODS = readFileSync('data/nevo/NEVO2025_v9.0.csv', 'utf8')
const LEGEND = readFileSync('data/nevo/NEVO2025_v9.0_Nutrienten_Nutrients.csv', 'utf8')
const all = parseNevo(FOODS, LEGEND, nevoIcon).map(expandFood)
const iconOfEnglish = (en: string) => all.find((f) => f.en === en)!.icon

describe('bundled icons', () => {
  it('has every icon in both styles, and no extra files', () => {
    for (const icon of FOOD_ICONS) {
      expect(existsSync(`public/food-icons/3d/${icon}.webp`), `${icon} 3d`).toBe(true)
      expect(existsSync(`public/food-icons/flat/${icon}.svg`), `${icon} flat`).toBe(true)
    }
    expect(new Set(FOOD_ICONS).size).toBe(FOOD_ICONS.length)
  })

  it('keeps the licence next to the icons', () => {
    expect(readFileSync('public/food-icons/LICENSE', 'utf8')).toMatch(/MIT License[\s\S]*Microsoft/)
  })

  it('has flat icons without scripts or outside links', () => {
    for (const icon of FOOD_ICONS) {
      const svg = readFileSync(`public/food-icons/flat/${icon}.svg`, 'utf8')
      expect(svg, icon).not.toMatch(/<script|on\w+=|href="http/i)
    }
  })
})

describe('NEVO foods', () => {
  it('gives every NEVO food a bundled icon', () => {
    expect(all.length).toBeGreaterThan(2000)
    const missing = all.filter((food) => !isFoodIcon(food.icon))
    expect(missing.map((f) => f.en)).toEqual([])
  })

  it('has a fallback icon for every NEVO food group', () => {
    const header = FOODS.split(/\r?\n/)[0].split('|').map((c) => c.trim().replace(/^"|"$/g, ''))
    const groupColumn = header.indexOf('Food group')
    const groups = new Set(
      FOODS.split(/\r?\n/)
        .slice(1)
        .filter((line) => line.trim())
        .map((line) => line.split('|')[groupColumn].trim().replace(/^"|"$/g, '')),
    )
    for (const group of groups) expect(isFoodIcon(NEVO_GROUP_ICONS[group]), group).toBe(true)
  })

  it('falls back to the food group when no keyword matches', () => {
    expect(nevoIcon('Eggs', 'Xyz', 'Xyz')).toBe('egg')
    expect(nevoIcon('Soups', '', '')).toBe('steaming_bowl')
    expect(nevoIcon('Unknown group', 'Xyz', 'Xyz')).toBe(NEUTRAL_ICON)
  })

  it.each([
    ['Egg whole chicken av boiled', 'egg'],
    ['Banana', 'banana'],
    ['Apple w skin av', 'red_apple'],
    ['Apple pie Dutch w shortbread average', 'pie'],
    ['Juice orange pasteurized', 'cup_with_straw'],
    ['Orange', 'tangerine'],
    ['Grapefruit', 'tangerine'],
    ['Rice white boiled', 'cooked_rice'],
    ['Rice cakes puffed natural w (sea)salt', 'rice_cracker'],
    ['Pasta white av boiled', 'spaghetti'],
    ['Wheat bread wholemeal av fine and coarse', 'bread'],
    ['Milk semi-skimmed', 'glass_of_milk'],
    ['Yoghurt drink', 'glass_of_milk'],
    ['Yoghurt Greek full fat', 'bowl_with_spoon'],
    ['Cheese Gouda 48+ av', 'cheese_wedge'],
    ['Chicken fillet raw', 'poultry_leg'],
    ['Minced beef raw', 'cut_of_meat'],
    ['Salmon farmed raw', 'fish'],
    ['Kipper smoked', 'fish'],
    ['Potatoes raw', 'potato'],
    ['Potato sweet raw', 'roasted_sweet_potato'],
    ['Chips prepared av', 'french_fries'],
    ['Broccoli raw', 'broccoli'],
    ['Beans French raw', 'pea_pod'],
    ['Beans kidney red canned', 'beans'],
    ['Peas chick boiled', 'beans'],
    ['Sweet pepper red raw', 'bell_pepper'],
    ['Peanut butter', 'peanuts'],
    ['Butter salted', 'butter'],
    ['Oil olive', 'olive'],
    ['Coffee prepared', 'hot_beverage'],
    ['Tea prepared', 'teacup_without_handle'],
    ['Beer pilsner', 'beer_mug'],
    ['Wine red', 'wine_glass'],
    ['Wine gum/ fruit gum', 'candy'],
    ['Chocolate milk', 'chocolate_bar'],
    ['Pizza w mozzarella Margherita', 'pizza'],
    ['Salad dressing vinaigrette', 'jar'],
    ['Salad egg', 'green_salad'],
    ['Soup tomato w noodles', 'steaming_bowl'],
    ['Stock cube', 'salt'],
    ['Pumpkin seeds', 'chestnut'],
    ['Nectarine', 'peach'],
    ['Cocktail snacks based on corn', 'pretzel'],
  ])('%s -> %s', (en, icon) => {
    expect(iconOfEnglish(en)).toBe(icon)
  })
})

describe('other foods', () => {
  it('matches Dutch and English names, with plurals and compound words', () => {
    expect(iconForText('Kipfilet')).toBe('poultry_leg')
    expect(iconForText('Volkoren brood')).toBe('bread')
    expect(iconForText('Halfvolle melk')).toBe('glass_of_milk')
    expect(iconForText('Griekse yoghurt')).toBe('bowl_with_spoon')
    expect(iconForText('Bananas')).toBe('banana')
    expect(iconForText('Crème brûlée')).toBe('custard')
    expect(iconForText('Proteïne reep')).toBe('chocolate_bar')
    expect(iconForText('Protein bar cookie dough')).toBe('chocolate_bar')
    expect(iconForText('Pancakes with syrup')).toBe('pancakes')
  })

  it('returns nothing for names without a known food', () => {
    expect(iconForText('Xyz 123')).toBeUndefined()
    expect(iconForText('')).toBeUndefined()
  })

  it('picks a packaged product icon from its most specific category, then its name', () => {
    expect(productIcon(['en:dairies', 'en:fermented-milk-products', 'en:yogurts', 'en:greek-yogurts'], 'Fage Total')).toBe('bowl_with_spoon')
    expect(productIcon(['en:beverages', 'en:carbonated-drinks', 'en:sodas', 'en:colas'], 'Coca-Cola')).toBe('cup_with_straw')
    expect(productIcon(['en:snacks', 'en:sweet-snacks', 'en:biscuits-and-cakes', 'en:biscuits'], 'Lu')).toBe('cookie')
    expect(productIcon(['en:spreads', 'en:sweet-spreads', 'en:hazelnut-spreads'], 'Nutella')).toBe('jar')
    expect(productIcon([], 'Pindakaas')).toBe('peanuts')
    expect(productIcon(undefined, 'Unknown thing')).toBe(NEUTRAL_ICON)
  })
})
