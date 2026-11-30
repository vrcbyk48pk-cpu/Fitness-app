import { useState } from 'react'
import { t } from '../i18n'
import type { Nutrients } from '../types'
import { type Amount, amountToGrams, servingOf } from '../units'
import { nutrientsFor } from '../utils'
import AmountPicker, { type AmountFood } from './AmountPicker'
import Button from './Button'
import MacroTiles from './MacroTiles'
import Sheet from './Sheet'
import type { LoggedAmount } from '../db'

interface Props {
  name: string
  food: AmountFood & Nutrients // per 100 g (or ml), with its unit and serving
  initial: Amount
  actionLabel: string // the text on the button, e.g. "Add ingredient"
  onSave: (amount: LoggedAmount) => void
  onClose: () => void
}

// Asks how much of something to use (an ingredient of a meal prep): in grams or ml, or in pieces.
export default function AmountSheet({ name, food, initial, actionLabel, onSave, onClose }: Props) {
  const serving = servingOf(food)
  const [amount, setAmount] = useState<Amount | null>(initial)
  const grams = amount ? amountToGrams(amount, serving) : 0

  function save() {
    if (!amount) return
    const counted = amount.mode === 'count' && serving
    onSave({ grams, count: counted ? amount.value : undefined, unit: counted ? serving.unit : undefined })
  }

  return (
    <Sheet title={name} onClose={onClose}>
      <div className="label">{t('common.amount')}</div>
      <AmountPicker food={food} initial={initial} onChange={setAmount} autoFocus />

      <div className="label">{t('common.thisAmount')}</div>
      <MacroTiles {...nutrientsFor(food, grams)} />

      <div className="sheet-actions">
        <Button variant="primary" block disabled={!amount} onClick={save}>
          {actionLabel}
        </Button>
      </div>
    </Sheet>
  )
}
