// The four numbers that are always known.
export interface Macros {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

// The extra values. They are optional: undefined means "unknown", which is not the same as 0.
// (Foods logged before the app tracked these have no value for them.)
export type Extra = 'fibre' | 'sugar' | 'salt'

export interface Nutrients extends Macros {
  fibre?: number
  sugar?: number
  salt?: number
}

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snacks'

// How a food is measured: grams, or millilitres for drinks and soups (1 ml is treated as 1 g).
export type Measure = 'g' | 'ml'

// Countable units. Their names are in the translation files as unit.<key>.
export type UnitKey = 'serving' | 'portion' | 'piece' | 'egg' | 'slice' | 'fillet'

// One serving or piece of a food: "1 egg = 55 g", "1 serving = 1 bar (55 g)".
export interface Serving {
  unit: UnitKey
  size: number // in the food's measure (g or ml)
  text?: string // the serving as Open Food Facts describes it, e.g. "1 bar (55 g)"
}

// A food. The nutrient values are always per 100 g.
export interface Product extends Nutrients {
  id: string // the barcode, "custom-..." for typed-in products, "prep-..." for meal preps, "nevo-..." for basic foods
  name: string
  brand?: string
  imageUrl?: string // small photo, for lists
  imageLarge?: string // larger photo, for the product sheet
  icon?: string // a food icon (see foodIcons.ts), shown when there is no photo
  source: 'openfoodfacts' | 'custom' | 'mealprep' | 'nevo'
  favourite: boolean
  lastUsed: number // timestamp, used to sort the "Recent" list (0 = not in Recent)
  lastGrams: number // the amount you logged last time (in g or ml), used for one-tap re-logging
  // How you entered the amount last time: 'base' = in g/ml, otherwise the unit, with lastCount of it.
  lastUnit?: UnitKey | 'base'
  lastCount?: number
  unit?: Measure // undefined = grams
  serving?: Serving // a serving size or natural unit, if the food has one
  portionGrams?: number // the weight of one portion, for meal preps that were divided into portions
}

// One thing you ate. The nutrients are already calculated for the grams eaten,
// so your history never changes if a product is edited later.
export interface Entry extends Nutrients {
  id?: number // filled in automatically by the database
  date: string // "YYYY-MM-DD" in local time
  meal: Meal
  productId: string
  name: string
  grams: number // the amount, in grams, or in ml when unit is 'ml'
  unit?: Measure
  // Set when the amount was chosen as a number of servings or pieces, e.g. 2 eggs.
  // Entries from before units existed only have portions (meal-prep portions).
  portions?: number
  portionUnit?: UnitKey
  createdAt: number
}

// Daily goals: kcal, grams of protein/carbs/fat, and grams of fibre.
export interface Targets extends Macros {
  fibre: number
}

// A product that isn't complete yet (used to pre-fill the manual entry form).
export type ProductDraft = Partial<Nutrients> & {
  id?: string
  name?: string
  brand?: string
  imageUrl?: string
  imageLarge?: string
  icon?: string
  unit?: Measure
  serving?: Serving
}

// One food inside a saved meal. The nutrients are for the grams listed (not per 100 g).
export interface SavedMealItem extends Nutrients {
  productId: string
  name: string
  grams: number
  unit?: Measure
  portions?: number
  portionUnit?: UnitKey
}

// A combination of foods you can log in one tap, e.g. "My usual breakfast".
export interface SavedMeal {
  id?: number
  name: string
  items: SavedMealItem[]
}

// One weigh-in. There is at most one per day (the date is the key).
export interface WeightEntry {
  date: string
  kg: number
}

// ---------- Meal prep ----------

// One ingredient of a meal prep. The nutrients are for the grams used (not per 100 g).
export interface Ingredient extends Nutrients {
  productId: string
  name: string
  grams: number // in ml when unit is 'ml'
  unit?: Measure
  portions?: number // set when it was entered as a number of pieces, e.g. 3 eggs
  portionUnit?: UnitKey
}

// A dish you cook in bulk. Its nutrition per 100 g follows from the ingredients
// and the weight of the finished dish.
export interface MealPrep {
  id: string
  name: string
  ingredients: Ingredient[]
  cookedWeight: number // grams of the whole finished dish
  portions?: number // how many containers it was divided into, if any
  updatedAt: number
}

// ---------- Profile (for the calorie goal calculator) ----------

export type Goal = 'lose' | 'muscle' | 'bulk' | 'recomp' | 'maintain'
export type Sex = 'male' | 'female'
export type Activity = 'sedentary' | 'light' | 'moderate' | 'very' | 'extreme'

export interface Profile {
  goal: Goal
  sex: Sex
  age: number // years
  heightCm: number
  weightKg: number // the current weight
  activity: Activity

  // Goal details. Optional: "stay healthy" has none, and older profiles may lack them.
  targetWeightKg?: number
  pace?: number // kg per week
  startWeightKg?: number // the weight when this target was set, for the progress bar
  startDate?: string // "YYYY-MM-DD"
}
