import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { addEntry, db, setFavourite } from '../db'
import { t } from '../i18n'
import type { Meal, Product } from '../types'
import { type Amount, amountToGrams, initialAmount, measureOf, per100Text, servingOf } from '../units'
import { formatDay, nutrientsFor } from '../utils'
import AmountPicker from './AmountPicker'
import Button from './Button'
import ExtrasLine from './ExtrasLine'
import Icon from './Icon'
import MacroTiles from './MacroTiles'
import MealPicker from './MealPicker'
import Sheet from './Sheet'

interface Props {
  product: Product
  date: string // the day the entry is added to
  meal: Meal // the meal that is selected when the sheet opens
  onClose: () => void
  onAdded: (message: string) => void
}

// Shows a product, lets you pick the amount and the meal, and logs it.
export default function ProductSheet({ product, date, meal: initialMeal, onClose, onAdded }: Props) {
  const serving = servingOf(product)
  const [meal, setMeal] = useState(initialMeal)
  // Starts with what you used last time for this food, or one serving/piece, or a typical amount.
  const [amount, setAmount] = useState<Amount | null>(() => initialAmount(product))
  // Read the favourite flag live from the database so the star updates when tapped.
  const favourite = useLiveQuery(() => db.products.get(product.id), [product.id])?.favourite ?? product.favourite

  const grams = amount ? amountToGrams(amount, serving) : 0

  async function add() {
    if (!amount) return
    const counted = amount.mode === 'count' && serving
    await addEntry(product, { grams, count: counted ? amount.value : undefined, unit: counted ? serving.unit : undefined }, date, meal)
    onAdded(t('product.added', { name: product.name }))
  }

  return (
    <Sheet title={t('add.title')} onClose={onClose}>
      <div className="product-head">
        {product.imageUrl ? (
          <img className="thumb large" src={product.imageUrl} alt="" />
        ) : (
          <div className="thumb large placeholder">
            <Icon name={product.source === 'mealprep' ? 'pot' : 'food'} size={30} />
          </div>
        )}
        <div className="row-main">
          <div className="product-name">{product.name}</div>
          {product.brand && <div className="muted">{product.brand}</div>}
          {product.source === 'mealprep' && <div className="muted">{t('picker.mealPrep')}</div>}
          {product.source === 'nevo' && <span className="tag">{t('basic.tag')}</span>}
        </div>
        <Button
          layout="round"
          icon={favourite ? 'starFilled' : 'star'}
          className={favourite ? 'is-favourite' : ''}
          onClick={() => setFavourite(product.id, !favourite)}
          aria-label={favourite ? t('product.unfavourite') : t('product.favourite')}
        />
      </div>

      <div className="label">{per100Text(measureOf(product))}</div>
      <MacroTiles {...product} />
      <ExtrasLine {...product} />

      <div className="label">{t('common.amount')}</div>
      <AmountPicker food={product} initial={initialAmount(product)} onChange={setAmount} />

      <div className="label">{t('common.meal')}</div>
      <MealPicker meal={meal} setMeal={setMeal} inset />

      <div className="label">{t('common.thisAmount')}</div>
      <MacroTiles {...nutrientsFor(product, grams)} />
      <ExtrasLine {...nutrientsFor(product, grams)} />

      {product.source === 'nevo' && <p className="muted extras">{t('about.nevo')}</p>}

      <div className="sheet-actions">
        <Button variant="primary" block onClick={add} disabled={!amount}>
          {t('product.addTo', { day: formatDay(date).toLowerCase() })}
        </Button>
      </div>
    </Sheet>
  )
}
