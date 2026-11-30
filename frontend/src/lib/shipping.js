import { site } from './site.js'

// Delivery pricing is set by the admin (Shipping page) — by location, with a weight surcharge.
export const NIGERIAN_STATES = [
  'Lagos', 'Abuja (FCT)', 'Ogun', 'Oyo', 'Rivers', 'Kano', 'Kaduna', 'Enugu',
  'Delta', 'Edo', 'Anambra', 'Imo', 'Abia', 'Akwa Ibom', 'Cross River',
  'Osun', 'Ondo', 'Ekiti', 'Kwara', 'Plateau', 'Benue', 'Niger', 'Katsina',
  'Bauchi', 'Borno', 'Sokoto', 'Kebbi', 'Zamfara', 'Jigawa', 'Yobe',
  'Adamawa', 'Taraba', 'Gombe', 'Nasarawa', 'Kogi', 'Bayelsa', 'Ebonyi',
]
export const HEAVY_ORDER_KG = 15
export const freeShippingOver = () => site.shipping.freeOver
export const freeWeightKg = () => site.shipping.freeKg

const zone = (state) => (state === 'Lagos' ? 'lagos' : state === 'Abuja (FCT)' ? 'abuja' : state === 'Rivers' ? 'portHarcourt' : state === 'Kano' ? 'kano' : 'other')
export const getBaseFee = (state) => site.shipping.fees[state ? zone(state) : 'other']

export function getDeliveryFee(state, weightKg = 0, subtotal = 0, freeShip = false, pickup = false) {
  if (pickup || freeShip || (site.shipping.freeOver > 0 && subtotal >= site.shipping.freeOver)) return 0
  const extra = Math.max(0, weightKg - site.shipping.freeKg)
  return getBaseFee(state) + Math.ceil(extra) * site.shipping.perKg
}
export function deliveryDays(state) {
  if (state === 'Lagos') return [1, 2]
  if (['Ogun', 'Oyo', 'Abuja (FCT)'].includes(state)) return [2, 3]
  return [3, 5]
}
export function deliveryEstimate(state = 'Lagos') {
  const [a, b] = deliveryDays(state)
  const f = (d) => {
    const x = new Date(); let n = d
    while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() !== 0) n-- }
    return x.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
  }
  return `${f(a)} – ${f(b)}`
}
