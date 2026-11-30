// Searching the basic foods by name, in Dutch and English, allowing small typos.
// Pure functions, unit-tested in foodSearch.test.ts.
import type { BasicFood } from './nevo'

// Lower case, no accents, and only letters and digits: "Knäckebröd" -> "knackebrod".
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const words = (text: string) => normalize(text).split(' ').filter(Boolean)

// How many single-letter edits turn a into b (Levenshtein distance).
function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), previous[j] + 1, current[j - 1] + 1)
    }
    previous = current
  }
  return previous[b.length]
}

// How well one typed word matches one word of a name. 0 = not at all.
function wordScore(query: string, word: string): number {
  if (word === query) return 10 // "ei" = "ei"
  // Plurals: "aardappelen", "tomaten", "eggs".
  if (query.length >= 3 && [query + 'en', query + 'n', query + 's', query + 'es'].includes(word)) return 9.5
  // Dutch compound words end in the main noun: "brood" in "tarwebrood" is bread.
  if (query.length >= 4 && word.endsWith(query)) return 7.5
  if (word.startsWith(query)) return 7 - Math.min(3, (word.length - query.length) / 3) // "kip" in "kipfilet"
  // Allow a typo in longer words: one for 4-7 letters, two from 8 letters.
  // Typos in the first letter are rare, so that letter must match (this also keeps searching fast).
  const allowed = query.length >= 8 ? 2 : query.length >= 4 ? 1 : 0
  if (allowed > 0 && word[0] === query[0] && word.length >= query.length - allowed) {
    // Compare with the start of the word, so a typo in "komkomer" still finds "komkommerschijven".
    const start = word.slice(0, query.length + allowed)
    const distance = Math.min(editDistance(query, word), editDistance(query, start))
    if (distance <= allowed) return 6 - distance * 1.5
  }
  if (query.length >= 4 && word.includes(query)) return 3 // "filet" in "kipfilet"
  return 0
}

const FILLER = new Set(['gem', 'rauw', 'raw'])

// How well a query matches one name (already split into words). Every typed word must match; 0 = no match.
function nameScore(queryWords: string[], nameWords: string[]): number {
  if (nameWords.length === 0) return 0
  let total = 0
  for (const [i, q] of queryWords.entries()) {
    let best = 0
    for (const [j, w] of nameWords.entries()) {
      const score = wordScore(q, w)
      // Matching the first word of the name counts extra: "Ei kippen-" before "Taart ... ei".
      if (score > 0) best = Math.max(best, score + (i === 0 && j === 0 ? 4 : 0))
    }
    if (best === 0) return 0
    total += best
  }
  // Shorter, simpler names first: "Banaan" before "Banaan bak- rijp rauw". NEVO's abbreviations
  // (m = with, z = without, gem = average) and "rauw" don't make a name less simple.
  const counted = nameWords.filter((w) => w.length > 2 && !FILLER.has(w)).length
  return total - counted * 0.6
}

// The names of a food, split into words once and then remembered.
interface Prepared {
  food: BasicFood
  nl: string[]
  en: string[]
  synonyms: string[]
  plain: number // how plain the food is: an average (2), raw (1), or a dish (0)
}

const prepared = new WeakMap<BasicFood[], Prepared[]>()

function prepare(foods: BasicFood[]): Prepared[] {
  let list = prepared.get(foods)
  if (!list) {
    list = foods.map((food) => ({
      food,
      nl: words(food.nl),
      en: words(food.en),
      synonyms: words(food.synonyms),
      plain: /\b(gem|av)\b/.test(food.nl + ' ' + food.en) ? 2 : /\b(rauw|raw)\b/.test(food.nl + ' ' + food.en) ? 1 : 0,
    }))
    prepared.set(foods, list)
  }
  return list
}

// Searches the basic foods. Returns the best matches first.
export function searchBasicFoods(foods: BasicFood[], query: string, limit = 25): BasicFood[] {
  const queryWords = words(query)
  if (queryWords.length === 0) return []
  const hits: { food: BasicFood; score: number }[] = []
  for (const item of prepare(foods)) {
    // The best of the Dutch name, the English name and the synonyms (which count a bit less).
    const score = Math.max(nameScore(queryWords, item.nl), nameScore(queryWords, item.en), nameScore(queryWords, item.synonyms) - 2)
    // Plain foods before prepared ones: "Komkommer m schil rauw" before "Komkommer gekookt",
    // and an average before a variety: "Egg whole chicken av" before "Egg white".
    if (score > 0) hits.push({ food: item.food, score: score + item.plain })
  }
  hits.sort((a, b) => b.score - a.score || a.food.nl.length - b.food.nl.length)
  return hits.slice(0, limit).map((hit) => hit.food)
}
