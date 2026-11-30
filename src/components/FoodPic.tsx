// The picture of a food, wherever a food is shown: the product photo from Open Food Facts,
// or a food icon (Microsoft Fluent Emoji) when there is no photo or it can't be loaded.
// Meal preps show a small cluster of their first three ingredients.
import { useLiveQuery } from 'dexie-react-hooks'
import { useState, useSyncExternalStore } from 'react'
import { db } from '../db'
import { MEAL_PREP_ICON, NEUTRAL_ICON, iconForText, isFoodIcon } from '../foodIcons'
import { prepProductId } from '../mealPrep'
import type { Product } from '../types'

export type PicSize = 'list' | 'large'

// ---------- Icon style ----------

// Pixel arcade uses the flat icons; every other theme the 3D ones.
function iconStyle(): '3d' | 'flat' {
  return document.documentElement.dataset.theme === 'pixel' ? 'flat' : '3d'
}

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function useIconStyle() {
  return useSyncExternalStore(subscribeToTheme, iconStyle, () => '3d' as const)
}

export function iconUrl(icon: string, style: '3d' | 'flat'): string {
  const key = isFoodIcon(icon) ? icon : NEUTRAL_ICON
  return `${import.meta.env.BASE_URL}food-icons/${style}/${key}.${style === '3d' ? 'webp' : 'svg'}`
}

// The icon for a product: the one stored with it, else one that matches its name.
// (Products saved before icons existed have none stored.)
export function iconOf(product: Pick<Product, 'icon' | 'name' | 'source'> | undefined, name: string): string {
  if (product?.source === 'mealprep') return MEAL_PREP_ICON
  if (product?.icon && isFoodIcon(product.icon)) return product.icon
  return iconForText(product?.name ?? name) ?? NEUTRAL_ICON
}

// ---------- Pictures ----------

interface Props {
  // The product, when the caller has it. Otherwise it is looked up by productId.
  product?: Product
  productId?: string
  name: string
  size?: PicSize
}

// A food's picture. Give it the product, or only its id (for log entries and meal items).
export function FoodPic({ product, productId, name, size = 'list' }: Props) {
  const id = product?.id ?? productId
  const looked = useLiveQuery(
    () => (product || !productId ? undefined : db.products.get(productId)),
    [product, productId],
  )
  const p = product ?? looked
  if (p?.source === 'mealprep' || id?.startsWith('prep-')) {
    return <PrepCluster prepProductIdValue={id!} name={name} size={size} />
  }
  return <Pic photo={size === 'large' ? largePhotos(p) : p?.imageUrl} icon={iconOf(p, name)} size={size} />
}

// The photos to try on the product sheet, largest first. Products saved before the large photo
// was stored only have the small one; Open Food Facts serves the same photo larger as ".400.jpg".
function largePhotos(p: Product | undefined): string[] {
  const small = p?.imageUrl
  const large = p?.imageLarge ?? small?.replace(/\.(100|200)\.jpg$/, '.400.jpg')
  return [large, small].filter((url, i, list): url is string => !!url && list.indexOf(url) === i)
}

// One rounded square with a photo or an icon. With several photos, the next one is tried when one
// can't be loaded (offline and never seen before), and the icon when none can.
export function Pic({ photo, icon, size = 'list' }: { photo?: string | string[]; icon: string; size?: PicSize | 'mini' }) {
  const style = useIconStyle()
  const photos = (Array.isArray(photo) ? photo : [photo]).filter((url): url is string => !!url)
  const [failed, setFailed] = useState<string[]>([])
  const showPhoto = photos.find((url) => !failed.includes(url))
  return (
    <span className={`food-pic ${size}${showPhoto ? ' has-photo' : ''}`} aria-hidden="true">
      {showPhoto ? (
        <img
          className="photo"
          key={showPhoto}
          src={showPhoto}
          alt=""
          loading={size === 'large' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed((list) => [...list, showPhoto])}
        />
      ) : (
        <img className="icon" src={iconUrl(icon, style)} alt="" loading="lazy" decoding="async" />
      )}
    </span>
  )
}

// A meal prep: up to three of its ingredients, overlapping a little.
function PrepCluster({ prepProductIdValue, name, size }: { prepProductIdValue: string; name: string; size: PicSize }) {
  const items = useLiveQuery(async () => {
    const prepId = prepProductIdValue.replace(/^prep-/, '')
    const prep = await db.mealPreps.get(prepId)
    if (!prep || prepProductId(prep.id) !== prepProductIdValue) return []
    const first = prep.ingredients.slice(0, 3)
    const products = await db.products.bulkGet(first.map((i) => i.productId))
    return first.map((ingredient, i) => ({ ingredient, product: products[i] }))
  }, [prepProductIdValue])
  return <Cluster items={(items ?? []).map(({ ingredient, product }) => ({ product, name: ingredient.name }))} fallbackName={name} size={size} />
}

// A cluster of up to three food pictures, e.g. the foods of a saved meal or meal prep.
export function Cluster({
  items,
  fallbackName,
  size = 'list',
}: {
  items: { product?: Product; name: string }[]
  fallbackName: string
  size?: PicSize
}) {
  const shown = items.slice(0, 3)
  if (shown.length === 0) return <Pic icon={MEAL_PREP_ICON} size={size} />
  if (shown.length === 1) return <Pic photo={shown[0].product?.imageUrl} icon={iconOf(shown[0].product, shown[0].name)} size={size} />
  return (
    <span className={`food-cluster ${size} n${shown.length}`} aria-label={fallbackName} role="img">
      {shown.map((item, i) => (
        <Pic key={i} photo={item.product?.imageUrl} icon={iconOf(item.product, item.name)} size="mini" />
      ))}
    </span>
  )
}

// A cluster for items that only have a product id and name (saved meals).
export function ItemCluster({ items, name, size = 'list' }: { items: { productId: string; name: string }[]; name: string; size?: PicSize }) {
  const first = items.slice(0, 3)
  const products = useLiveQuery(() => db.products.bulkGet(first.map((i) => i.productId)), [first.map((i) => i.productId).join('|')])
  return (
    <Cluster
      items={first.map((item, i) => ({ product: products?.[i] ?? undefined, name: item.name }))}
      fallbackName={name}
      size={size}
    />
  )
}
