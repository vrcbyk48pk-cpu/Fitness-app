import { useState } from 'react'
import { inputNumber, t } from '../i18n'
import type { Product } from '../types'
import {
  type Amount,
  amountToGrams,
  countText,
  measureOf,
  measureText,
  pickText,
  quickPicks,
  servingOf,
  unitSwitchLabel,
} from '../units'
import { parseNumber } from '../utils'
import Button from './Button'
import Segmented from './Segmented'

// What the picker needs to know about the food.
export type AmountFood = Pick<Product, 'unit' | 'kcal' | 'serving' | 'portionGrams'>

interface Props {
  food: AmountFood
  initial: Amount
  // Called on every change with the amount, or null while the input is not a valid number.
  onChange: (amount: Amount | null) => void
  autoFocus?: boolean
}

// Choose an amount: in servings or pieces when the food has them ("2 eggs", "1 serving"),
// or in grams (ml for drinks). The quick picks fit what is being counted.
export default function AmountPicker({ food, initial, onChange, autoFocus }: Props) {
  const serving = servingOf(food)
  const measure = measureOf(food)
  const [mode, setMode] = useState<Amount['mode']>(serving ? initial.mode : 'base')
  const [text, setText] = useState(inputNumber(initial.value))

  const value = parseNumber(text)
  const valid = value !== null && value > 0
  const grams = valid ? amountToGrams({ mode, value }, serving) : 0

  function update(nextMode: Amount['mode'], nextText: string) {
    setMode(nextMode)
    setText(nextText)
    const n = parseNumber(nextText)
    onChange(n !== null && n > 0 ? { mode: nextMode, value: n } : null)
  }

  // Switching keeps the same amount: 2 eggs (110 g) becomes 110 g, and back.
  function switchMode(next: Amount['mode']) {
    if (next === mode) return
    if (!serving) return update(next, text)
    if (next === 'base') return update(next, inputNumber(valid ? grams : serving.size))
    const count = valid ? Math.round((grams / serving.size) * 2) / 2 : 1 // to the nearest half
    update(next, inputNumber(Math.max(0.5, count)))
  }

  return (
    <>
      {serving && (
        <div className="unit-picker">
          <Segmented
            options={[
              { value: 'count', label: unitSwitchLabel(serving.unit) },
              { value: 'base', label: unitSwitchLabel(measure) },
            ]}
            value={mode}
            onChange={switchMode}
            inset
          />
        </div>
      )}
      <div className="input-row">
        <input
          className="input number amount-input"
          inputMode="decimal"
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => update(mode, e.target.value)}
          onFocus={(e) => e.target.select()}
          aria-label={mode === 'count' && serving ? unitSwitchLabel(serving.unit) : unitSwitchLabel(measure)}
        />
        <span className="muted">
          {mode === 'count' && serving
            ? // "2 eggs · 110 g"
              `${countText(valid ? value : 0, serving.unit).replace(/^[\d.,½]+\s*/, '')} · ${measureText(grams, measure)}`
            : measure}
        </span>
      </div>
      {serving && mode === 'count' && (
        <p className="muted extras">
          {serving.text
            ? t('product.servingText', { text: serving.text })
            : t('product.unitSize', { amount: measureText(serving.size, measure) })}
        </p>
      )}
      <div className="quick-row">
        {quickPicks(food, mode).map((pick) => (
          <Button
            key={pick}
            size="small"
            variant={valid && value === pick ? 'primary' : 'quiet'}
            onClick={() => update(mode, inputNumber(pick))}
          >
            {pickText(pick, mode, measure)}
          </Button>
        ))}
      </div>
    </>
  )
}
