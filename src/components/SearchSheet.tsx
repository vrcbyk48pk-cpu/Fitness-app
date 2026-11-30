import { useState } from 'react'
import { type LookupResult, saveDraft, searchProducts, searchSaved } from '../api'
import { basicFoodToProduct, basicProductId, loadBasicFoods } from '../basicFoods'
import { db, saveProduct } from '../db'
import { searchBasicFoods } from '../foodSearch'
import { getLanguage, num, t } from '../i18n'
import type { BasicFood } from '../nevo'
import type { Product, ProductDraft } from '../types'
import { measureOf } from '../units'
import Button from './Button'
import Icon from './Icon'
import Sheet from './Sheet'

interface Props {
  onClose: () => void
  onResult: (result: LookupResult) => void // called when a search result is tapped
}

// Search by name. First the built-in basic foods (eggs, rice, cucumber...), which also work
// offline, then your own foods, then packaged products from Open Food Facts.
export default function SearchSheet({ onClose, onResult }: Props) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [basic, setBasic] = useState<BasicFood[]>([])
  const [saved, setSaved] = useState<Product[]>([])
  const [online, setOnline] = useState<ProductDraft[]>([])

  async function search(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    setStatus('loading')
    // Basic foods and your saved foods are found instantly, also without internet.
    setBasic(searchBasicFoods(await loadBasicFoods(), q, 12))
    // Basic foods you used before are shown with the basic foods, not twice.
    const savedResults = (await searchSaved(q)).filter((p) => p.source !== 'nevo')
    setSaved(savedResults)
    try {
      const results = await searchProducts(q)
      // Don't show a product twice if it is already in the saved list.
      const savedIds = new Set(savedResults.map((p) => p.id))
      setOnline(results.filter((r) => !savedIds.has(r.id!)))
      setStatus('done')
    } catch {
      setOnline([])
      setStatus('error')
    }
  }

  // A basic food becomes a product when it is picked, so it can be logged, starred and found in Recent.
  async function pickBasic(food: BasicFood) {
    const existing = await db.products.get(basicProductId(food.code))
    const product = basicFoodToProduct(food, getLanguage(), existing)
    await saveProduct(product)
    onResult({ status: 'found', product })
  }

  return (
    <Sheet title={t('search.title')} onClose={onClose}>
      <form className="input-row" onSubmit={search}>
        <input
          className="input"
          type="search"
          enterKeyHint="search"
          autoFocus
          placeholder={t('search.placeholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button variant="primary" layout="round" icon="search" type="submit" disabled={status === 'loading'} aria-label={t('search.title')} />
      </form>

      <div className="search-results">
        {basic.length > 0 && <div className="label">{t('search.basicFoods')}</div>}
        {basic.map((food) => (
          <ResultRow
            key={food.code}
            name={getLanguage() === 'nl' ? food.nl : food.en}
            detail={<span className="tag">{t('basic.tag')}</span>}
            kcal={food.kcal}
            measure={food.liquid ? 'ml' : 'g'}
            onClick={() => pickBasic(food)}
          />
        ))}
        {basic.length > 0 && <p className="muted extras">{t('about.nevo')}</p>}

        {saved.length > 0 && <div className="label">{t('search.yourFoods')}</div>}
        {saved.map((p) => (
          <ResultRow
            key={p.id}
            name={p.name}
            detail={p.brand ?? (p.source === 'mealprep' ? t('picker.mealPrep') : t('search.noBrand'))}
            imageUrl={p.imageUrl}
            kcal={p.kcal}
            measure={measureOf(p)}
            onClick={() => onResult({ status: 'found', product: p })}
          />
        ))}

        {status === 'loading' && <p className="empty">{t('search.searching')}</p>}

        {online.length > 0 && <div className="label">Open Food Facts</div>}
        {online.map((draft) => (
          <ResultRow
            key={draft.id}
            name={draft.name ?? ''}
            detail={draft.brand ?? t('search.noBrand')}
            imageUrl={draft.imageUrl}
            kcal={draft.kcal}
            measure={measureOf(draft)}
            onClick={async () => onResult(await saveDraft(draft))}
          />
        ))}
        {online.length > 0 && <p className="muted extras">{t('search.offCredit')}</p>}

        {status === 'error' && <p className="note">{t('search.offline')}</p>}
        {status === 'done' && basic.length + saved.length + online.length === 0 && (
          <p className="empty">{t('search.nothing')}</p>
        )}
      </div>
    </Sheet>
  )
}

interface RowProps {
  name: string
  detail: React.ReactNode
  imageUrl?: string
  kcal?: number
  measure: 'g' | 'ml'
  onClick: () => void
}

function ResultRow({ name, detail, imageUrl, kcal, measure, onClick }: RowProps) {
  return (
    <button className="row plain" onClick={onClick}>
      {imageUrl ? (
        <img className="thumb" src={imageUrl} alt="" loading="lazy" />
      ) : (
        <div className="thumb placeholder">
          <Icon name="food" />
        </div>
      )}
      <div className="row-main">
        <div className="row-title">{name}</div>
        <div className="muted">{detail}</div>
      </div>
      <div className="result-kcal">
        {kcal === undefined ? (
          <span className="muted">{t('search.noKcal')}</span>
        ) : (
          <>
            <b>{num(kcal)}</b>
            <span className="muted">{t('search.per100', { unit: measure })}</span>
          </>
        )}
      </div>
    </button>
  )
}
