import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { normalize, searchBasicFoods } from './foodSearch'
import { expandFood, parseNevo } from './nevo'

const foods = parseNevo(
  readFileSync('data/nevo/NEVO2025_v9.0.csv', 'utf8'),
  readFileSync('data/nevo/NEVO2025_v9.0_Nutrienten_Nutrients.csv', 'utf8'),
).map(expandFood)

const names = (query: string, n = 5) => searchBasicFoods(foods, query, n).map((f) => f.nl)
const rank = (query: string, name: string) => searchBasicFoods(foods, query, 200).findIndex((f) => f.nl === name)

describe('normalize', () => {
  it('drops case, accents and punctuation', () => {
    expect(normalize('Knäckebröd')).toBe('knackebrod')
    expect(normalize('Ei kippen- gekookt')).toBe('ei kippen gekookt')
    expect(normalize('  Pindakaas 100% pinda’s ')).toBe('pindakaas 100 pinda s')
  })
})

describe('searchBasicFoods', () => {
  it('puts the plain food first: "ei" finds eggs before egg salad', () => {
    const top = names('ei')
    expect(top[0]).toMatch(/^Ei kippen- /)
    expect(top.every((n) => n.startsWith('Ei kippen- '))).toBe(true)
    const salad = rank('ei', 'Eiersalade')
    if (salad !== -1) expect(salad).toBeGreaterThan(rank('ei', 'Ei kippen- gekookt gem'))
  })

  it('finds common basic foods by their Dutch name', () => {
    expect(names('komkommer')[0]).toMatch(/^Komkommer [mz] schil rauw/)
    expect(names('kipfilet')[0]).toMatch(/^Kipfilet (rauw|bereid)$/)
    expect(names('banaan')[0]).toBe('Banaan')
    expect(names('rijst')[0]).toMatch(/^Rijst /)
    expect(names('appel')[0]).toMatch(/^Appel [mz] schil gem/)
    expect(names('melk halfvolle')[0]).toBe('Melk halfvolle')
    expect(names('aardappel', 3)).toContain('Aardappelen rauw')
  })

  it('finds Dutch compound words by their last part', () => {
    // There is no food called just "Brood": breads are "Tarwebrood ...", "Roggebrood ...".
    expect(names('brood', 3).every((n) => /brood /i.test(n + ' '))).toBe(true)
  })

  it('prefers the whole food over a part of it', () => {
    expect(names('egg')[0]).toMatch(/^Ei kippen- /)
  })

  it('finds foods by their English name', () => {
    expect(names('cucumber')[0]).toMatch(/^Komkommer/)
    expect(names('banana')[0]).toBe('Banaan')
    expect(names('chicken fillet')[0]).toMatch(/^Kipfilet/)
    expect(names('oat flakes')[0]).toBe('Vlokken haver-')
  })

  it('finds foods by their synonyms', () => {
    // Oats are called "Vlokken haver-" in NEVO, with "Havermout" as synonym.
    expect(names('havermout', 3)).toContain('Vlokken haver-')
  })

  it('tolerates typos', () => {
    expect(names('komkomer')[0]).toMatch(/^Komkommer/)
    expect(names('kipfillet')[0]).toMatch(/^Kipfilet/)
    expect(names('bannaan')[0]).toBe('Banaan')
    expect(names('cucumbr')[0]).toMatch(/^Komkommer/)
  })

  it('needs every typed word to match', () => {
    expect(names('kipfilet rauw')[0]).toBe('Kipfilet rauw')
    expect(names('rijst zilvervlies')[0]).toMatch(/^Rijst zilvervlies-/)
  })

  it('returns nothing for nonsense or an empty query', () => {
    expect(searchBasicFoods(foods, 'xqzwv')).toEqual([])
    expect(searchBasicFoods(foods, '   ')).toEqual([])
  })

  it('is fast enough to run on every search', () => {
    const start = performance.now()
    for (let i = 0; i < 20; i++) searchBasicFoods(foods, 'kipfilet')
    expect((performance.now() - start) / 20).toBeLessThan(50)
  })
})
