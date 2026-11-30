import { useEffect, useState } from 'react'
import { naira } from '../../lib/config.js'
import { api } from '../../admin/api.js'
import { Btn, Card, Field, Loading, PageHeader, Toggle, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

const ZONES = [['lagos', 'Lagos'], ['abuja', 'Abuja (FCT)'], ['portHarcourt', 'Port Harcourt (Rivers)'], ['kano', 'Kano'], ['other', 'All other states']]

export default function AdminShipping() {
  const { toast } = useAdmin()
  const { data, loading, error, reload } = useLoad('/api/admin/settings')
  const [f, setF] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (data) setF(JSON.parse(JSON.stringify(data.shipping))) }, [data])
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))

  async function save() {
    setBusy(true)
    try { await api('/api/admin/settings/shipping', { method: 'PUT', body: f }); toast('Shipping settings saved — live on the store'); reload() } catch (e) { toast(e.message, 'err') }
    setBusy(false)
  }
  return (
    <>
      <PageHeader title="SHIPPING & TRANSPORT" sub="Delivery fees, free shipping, pickup and when customers pay for delivery"><Btn variant="primary" onClick={save} disabled={busy || !f}>{busy ? 'Saving…' : 'Save changes'}</Btn></PageHeader>
      <Loading loading={loading || !f} error={error}>
        {f && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="space-y-4">
              <h2 className="font-display text-lg text-ink">DELIVERY FEE BY LOCATION</h2>
              <div className="grid sm:grid-cols-2 gap-4">{ZONES.map(([k, label]) => <Field key={k} label={`${label} (₦)`}><input type="number" min="0" className={inputCls} value={f.fees[k]} onChange={(e) => set('fees', { ...f.fees, [k]: e.target.value })} /></Field>)}</div>
              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                <Field label="Free weight allowance (kg)" hint="Heavier orders pay extra"><input type="number" min="0" className={inputCls} value={f.freeKg} onChange={(e) => set('freeKg', e.target.value)} /></Field>
                <Field label="Extra fee per kg above that (₦)"><input type="number" min="0" className={inputCls} value={f.perKg} onChange={(e) => set('perKg', e.target.value)} /></Field>
              </div>
            </Card>

            <div className="space-y-6">
              <Card className="space-y-3">
                <h2 className="font-display text-lg text-ink">FREE SHIPPING</h2>
                <Field label="Free delivery for orders above (₦)" hint="Set 0 to turn free shipping off"><input type="number" min="0" className={inputCls} value={f.freeOver} onChange={(e) => set('freeOver', e.target.value)} /></Field>
                <p className="text-xs text-muted">{Number(f.freeOver) > 0 ? `Orders of ${naira(f.freeOver)} or more ship free.` : 'Free shipping is off.'} Remember to update the banner text under Website Content if it mentions the amount.</p>
              </Card>
              <Card className="space-y-4">
                <h2 className="font-display text-lg text-ink">PICKUP & PAYMENT OPTIONS</h2>
                <Toggle label="Store pickup (₦0 shipping)" hint="Customers can choose to collect their order" checked={f.pickupEnabled} onChange={(v) => set('pickupEnabled', v)} />
                {f.pickupEnabled && <Field label="Pickup address / instructions"><input className={inputCls} value={f.pickupAddress} onChange={(e) => set('pickupAddress', e.target.value)} /></Field>}
                <Toggle label="Allow “Pay shipping on delivery”" hint="Customer pays goods online with Paystack and the delivery fee to the rider when goods land. Turn off to make everyone pay shipping online." checked={f.payOnDeliveryEnabled} onChange={(v) => set('payOnDeliveryEnabled', v)} />
                <Toggle label="Allow online payment (Paystack)" hint="Turn off to accept pay-on-delivery orders only" checked={f.onlineEnabled !== false} onChange={(v) => set('onlineEnabled', v)} />
              </Card>
            </div>
          </div>
        )}
      </Loading>
    </>
  )
}
