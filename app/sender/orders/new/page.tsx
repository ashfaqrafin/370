'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Package,
  MapPin,
  Zap,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Info,
  Shield,
  Snowflake,
  AlertTriangle,
} from 'lucide-react'

function formatCurrency(amount: number): string {
  return `৳${amount.toFixed(2)}`
}

interface Hub {
  hubID: string
  hubName: string
  address: string
  latitude: number
  longitude: number
  zone: { zoneName: string; zoneType: string; isInterCity: boolean }
}

function haversineKM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const URGENCY_OPTIONS = [
  {
    value: '1.0',
    label: 'Standard',
    desc: '2–3 business days',
    badge: '1× price',
    color: 'border-gray-200',
    selectedColor: 'border-orange-500 bg-orange-50',
  },
  {
    value: '1.5',
    label: 'Express',
    desc: 'Next-day delivery',
    badge: '1.5× price',
    color: 'border-gray-200',
    selectedColor: 'border-orange-500 bg-orange-50',
  },
  {
    value: '2.0',
    label: 'Urgent',
    desc: 'Same-day delivery',
    badge: '2× price',
    color: 'border-gray-200',
    selectedColor: 'border-orange-500 bg-orange-50',
  },
]

interface FormData {
  itemType: string
  weightKG: string
  dimensionsCM: string
  isFragile: boolean
  isPerishable: boolean
  requiresCertified: boolean
  pickupHubID: string
  dropHubID: string
  urgencyFactor: string
}

const INITIAL_FORM: FormData = {
  itemType: '',
  weightKG: '',
  dimensionsCM: '',
  isFragile: false,
  isPerishable: false,
  requiresCertified: false,
  pickupHubID: '',
  dropHubID: '',
  urgencyFactor: '1.0',
}

export default function NewOrderPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [hubs, setHubs] = useState<Hub[]>([])
  const [hubsLoading, setHubsLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [estimatedFee, setEstimatedFee] = useState<number | null>(null)
  const [distanceKM, setDistanceKM] = useState<number | null>(null)
  const [form, setForm] = useState<FormData>(INITIAL_FORM)

  // Load hubs
  useEffect(() => {
    fetch('/api/hubs')
      .then((r) => r.json())
      .then((data) => {
        setHubs(Array.isArray(data) ? data : [])
        setHubsLoading(false)
      })
      .catch(() => setHubsLoading(false))
  }, [])

  // Recalculate price whenever relevant fields change
  useEffect(() => {
    if (!form.weightKG || !form.pickupHubID || !form.dropHubID) {
      setEstimatedFee(null)
      setDistanceKM(null)
      return
    }
    const pickup = hubs.find((h) => h.hubID === form.pickupHubID)
    const drop = hubs.find((h) => h.hubID === form.dropHubID)
    if (!pickup || !drop) return

    const dist = haversineKM(pickup.latitude, pickup.longitude, drop.latitude, drop.longitude)
    setDistanceKM(dist)
    const base = 50 + Number(form.weightKG) * 30 + dist * 5
    setEstimatedFee(Math.round(base * Number(form.urgencyFactor)))
  }, [form.weightKG, form.pickupHubID, form.dropHubID, form.urgencyFactor, hubs])

  function update<K extends keyof FormData>(field: K, value: FormData[K]) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function step1Valid() {
    return form.itemType.trim().length > 0 && Number(form.weightKG) > 0
  }

  function step2Valid() {
    return form.pickupHubID.length > 0 && form.dropHubID.length > 0
  }

  async function handleSubmit() {
    setSubmitting(true)
    setError('')

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        weightKG: Number(form.weightKG),
        urgencyFactor: Number(form.urgencyFactor),
      }),
    })

    const data = await res.json()
    setSubmitting(false)

    if (!res.ok) {
      setError(data.error || 'Failed to place order. Please try again.')
    } else {
      router.push(`/sender/orders/${data.orderID}`)
    }
  }

  const pickupHub = hubs.find((h) => h.hubID === form.pickupHubID)
  const dropHub = hubs.find((h) => h.hubID === form.dropHubID)
  const selectedUrgency = URGENCY_OPTIONS.find((o) => o.value === form.urgencyFactor)

  // Zone warning for inter-city
  const isInterCity = pickupHub?.zone?.isInterCity || dropHub?.zone?.isInterCity
  const needsCertified = form.requiresCertified || isInterCity || false

  const STEPS = ['Parcel Details', 'Route & Urgency', 'Review & Pay']

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/sender/orders"
          className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">New Delivery</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Get an instant quote and place your order
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1">
        {STEPS.map((label, idx) => {
          const num = idx + 1
          const done = step > num
          const active = step === num
          return (
            <div key={label} className="flex items-center gap-1 flex-1 last:flex-none">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all flex-shrink-0 ${
                    done
                      ? 'bg-green-500 text-white'
                      : active
                        ? 'bg-orange-500 text-white shadow-md shadow-orange-200'
                        : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {done ? '✓' : num}
                </div>
                <span
                  className={`text-xs font-semibold hidden sm:block ${
                    active ? 'text-gray-900' : done ? 'text-green-600' : 'text-gray-400'
                  }`}
                >
                  {label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-px mx-2 ${step > num ? 'bg-green-400' : 'bg-gray-200'}`}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* ── STEP 1: Parcel Details ── */}
      {step === 1 && (
        <div className="card space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="bg-orange-100 text-orange-600 p-2 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-gray-900">Parcel Details</h2>
              <p className="text-xs text-gray-400">Tell us what you&apos;re sending</p>
            </div>
          </div>

          {/* Item type */}
          <div>
            <label className="label">
              Item Type <span className="text-red-500">*</span>
            </label>
            <input
              value={form.itemType}
              onChange={(e) => update('itemType', e.target.value)}
              className="input"
              placeholder="e.g. Electronics, Clothing, Documents, Groceries…"
            />
          </div>

          {/* Weight + Dimensions */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">
                Weight (KG) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={form.weightKG}
                onChange={(e) => update('weightKG', e.target.value)}
                className="input"
                placeholder="0.0"
              />
              {form.weightKG && Number(form.weightKG) <= 0 && (
                <p className="text-xs text-red-500 mt-1">Weight must be greater than 0</p>
              )}
            </div>
            <div>
              <label className="label">Dimensions (cm)</label>
              <input
                value={form.dimensionsCM}
                onChange={(e) => update('dimensionsCM', e.target.value)}
                className="input"
                placeholder="L × W × H"
              />
            </div>
          </div>

          {/* Pricing preview */}
          {form.weightKG && Number(form.weightKG) > 0 && (
            <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-sm">
              <p className="text-orange-700 font-semibold text-xs mb-1">Pricing preview</p>
              <p className="text-orange-600 text-xs">
                Weight fee: {formatCurrency(Number(form.weightKG) * 30)} &nbsp;|&nbsp; Base rate:
                ৳50.00 &nbsp;|&nbsp; + Distance fee (after hub selection)
              </p>
            </div>
          )}

          {/* Special handling */}
          <div>
            <p className="label">Special Handling</p>
            <div className="space-y-2">
              {[
                {
                  key: 'isFragile' as const,
                  icon: <AlertTriangle className="w-4 h-4 text-red-500" />,
                  label: 'Fragile',
                  desc: 'Handle with extreme care — glass, ceramics, electronics',
                  checked: form.isFragile,
                },
                {
                  key: 'isPerishable' as const,
                  icon: <Snowflake className="w-4 h-4 text-blue-500" />,
                  label: 'Perishable',
                  desc: 'Temperature-sensitive — food, medicine, flowers',
                  checked: form.isPerishable,
                },
                {
                  key: 'requiresCertified' as const,
                  icon: <Shield className="w-4 h-4 text-purple-500" />,
                  label: 'Requires Certified Courier',
                  desc: 'High-value, restricted, or sensitive items',
                  checked: form.requiresCertified,
                },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    form[opt.key]
                      ? 'border-orange-300 bg-orange-50'
                      : 'border-gray-100 hover:border-gray-200 bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form[opt.key]}
                    onChange={(e) => update(opt.key, e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-orange-500 flex-shrink-0"
                  />
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    <span className="flex-shrink-0 mt-0.5">{opt.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{opt.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!step1Valid()}
            className="btn-primary w-full py-3 font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Continue to Route <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── STEP 2: Route & Urgency ── */}
      {step === 2 && (
        <div className="card space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="bg-orange-100 text-orange-600 p-2 rounded-xl">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-gray-900">Route &amp; Urgency</h2>
              <p className="text-xs text-gray-400">Select hubs and delivery speed</p>
            </div>
          </div>

          {/* Pickup hub */}
          <div>
            <label className="label">
              Pickup Hub <span className="text-red-500">*</span>
            </label>
            {hubsLoading ? (
              <div className="input bg-gray-50 animate-pulse h-11" />
            ) : (
              <select
                value={form.pickupHubID}
                onChange={(e) => update('pickupHubID', e.target.value)}
                className="input"
              >
                <option value="">Select pickup hub…</option>
                {hubs.map((hub) => (
                  <option key={hub.hubID} value={hub.hubID}>
                    {hub.hubName} — {hub.zone?.zoneName}
                  </option>
                ))}
              </select>
            )}
            {pickupHub && (
              <p className="text-xs text-gray-400 mt-1 pl-1">
                📍 {pickupHub.address}
                {pickupHub.zone?.isInterCity && (
                  <span className="ml-2 text-purple-600 font-semibold">
                    🛣️ Inter-City zone — certified courier required
                  </span>
                )}
              </p>
            )}
          </div>

          {/* Drop hub */}
          <div>
            <label className="label">
              Drop Hub <span className="text-red-500">*</span>
            </label>
            {hubsLoading ? (
              <div className="input bg-gray-50 animate-pulse h-11" />
            ) : (
              <select
                value={form.dropHubID}
                onChange={(e) => update('dropHubID', e.target.value)}
                className="input"
              >
                <option value="">Select destination hub…</option>
                {hubs
                  .filter((h) => h.hubID !== form.pickupHubID)
                  .map((hub) => (
                    <option key={hub.hubID} value={hub.hubID}>
                      {hub.hubName} — {hub.zone?.zoneName}
                    </option>
                  ))}
              </select>
            )}
            {dropHub && (
              <p className="text-xs text-gray-400 mt-1 pl-1">
                📍 {dropHub.address}
              </p>
            )}
          </div>

          {/* Distance badge */}
          {distanceKM !== null && (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm">
              <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" />
              <p className="text-blue-700">
                Estimated distance:{' '}
                <span className="font-bold">{distanceKM.toFixed(1)} km</span>
                &nbsp;·&nbsp; Distance fee:{' '}
                <span className="font-bold">{formatCurrency(distanceKM * 5)}</span>
              </p>
            </div>
          )}

          {/* Intercity warning */}
          {isInterCity && (
            <div className="flex items-start gap-2 bg-purple-50 border border-purple-100 rounded-xl p-3 text-sm">
              <Shield className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
              <p className="text-purple-700">
                <span className="font-bold">Inter-City Route Detected.</span> This delivery will
                automatically require a{' '}
                <span className="font-bold">Certified Courier</span>.
              </p>
            </div>
          )}

          {/* Urgency */}
          <div>
            <label className="label flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-orange-500" /> Urgency Level
            </label>
            <div className="space-y-2">
              {URGENCY_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    form.urgencyFactor === opt.value ? opt.selectedColor : opt.color + ' bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="urgency"
                      value={opt.value}
                      checked={form.urgencyFactor === opt.value}
                      onChange={(e) => update('urgencyFactor', e.target.value)}
                      className="accent-orange-500"
                    />
                    <div>
                      <p className="text-sm font-bold text-gray-900">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      form.urgencyFactor === opt.value ? 'text-orange-600' : 'text-gray-400'
                    }`}
                  >
                    {opt.badge}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Live fee estimate */}
          {estimatedFee !== null && (
            <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-orange-800">Estimated Delivery Fee</p>
                <p className="text-xs text-orange-500 mt-0.5">
                  Includes urgency multiplier &amp; zone rates
                </p>
              </div>
              <p className="text-3xl font-extrabold text-orange-600">
                {formatCurrency(estimatedFee)}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="btn-secondary flex-1 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!step2Valid()}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              Review Order <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Review & Confirm ── */}
      {step === 3 && (
        <div className="card space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="bg-green-100 text-green-600 p-2 rounded-xl">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-gray-900">Review &amp; Confirm</h2>
              <p className="text-xs text-gray-400">Double-check everything before paying</p>
            </div>
          </div>

          {/* Summary table */}
          <div className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
            {/* Parcel section */}
            <div className="px-4 py-2 bg-gray-100 border-b border-gray-200">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Parcel</p>
            </div>
            {[
              { label: 'Item Type', value: form.itemType },
              { label: 'Weight', value: `${form.weightKG} kg` },
              { label: 'Dimensions', value: form.dimensionsCM || '—' },
              {
                label: 'Special Flags',
                value: [
                  form.isFragile && '⚠️ Fragile',
                  form.isPerishable && '❄️ Perishable',
                  needsCertified && '🛡️ Certified Required',
                ]
                  .filter(Boolean)
                  .join('  ') || 'None',
              },
            ].map((row) => (
              <div key={row.label} className="flex justify-between px-4 py-3 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-500">{row.label}</span>
                <span className="text-sm font-semibold text-gray-800">{row.value}</span>
              </div>
            ))}

            {/* Route section */}
            <div className="px-4 py-2 bg-gray-100 border-b border-gray-200 border-t border-gray-200">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Route</p>
            </div>
            {[
              { label: 'Pickup Hub', value: pickupHub?.hubName ?? '—' },
              { label: 'Drop Hub', value: dropHub?.hubName ?? '—' },
              {
                label: 'Distance',
                value: distanceKM ? `~${distanceKM.toFixed(1)} km` : '—',
              },
              {
                label: 'Urgency',
                value: `${selectedUrgency?.label ?? '—'} (${selectedUrgency?.badge ?? ''})`,
              },
            ].map((row) => (
              <div key={row.label} className="flex justify-between px-4 py-3 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-500">{row.label}</span>
                <span className="text-sm font-semibold text-gray-800">{row.value}</span>
              </div>
            ))}

            {/* Pricing section */}
            <div className="px-4 py-2 bg-gray-100 border-b border-gray-200 border-t border-gray-200">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Pricing Breakdown</p>
            </div>
            {[
              { label: 'Base Rate', value: '৳50.00' },
              {
                label: `Weight (${form.weightKG}kg × ৳30)`,
                value: formatCurrency(Number(form.weightKG) * 30),
              },
              {
                label: `Distance (${distanceKM?.toFixed(1) ?? '?'}km × ৳5)`,
                value: distanceKM ? formatCurrency(distanceKM * 5) : '—',
              },
              {
                label: `Urgency Multiplier (${form.urgencyFactor}×)`,
                value: `×${form.urgencyFactor}`,
              },
            ].map((row) => (
              <div key={row.label} className="flex justify-between px-4 py-3 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-500">{row.label}</span>
                <span className="text-sm font-semibold text-gray-800">{row.value}</span>
              </div>
            ))}

            {/* Total */}
            <div className="flex justify-between items-center px-4 py-4 bg-orange-50 border-t-2 border-orange-200">
              <span className="font-bold text-gray-900">Total Fee</span>
              <span className="text-2xl font-extrabold text-orange-600">
                {estimatedFee ? formatCurrency(estimatedFee) : '—'}
              </span>
            </div>
          </div>

          {/* Escrow notice */}
          <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4">
            <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-blue-800">Escrow Payment Protection</p>
              <p className="text-xs text-blue-600 mt-0.5 leading-relaxed">
                Your payment will be held securely in escrow upon order placement. Funds are only
                released to the courier once delivery is confirmed — you&apos;re fully protected.
              </p>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 bg-red-50 text-red-700 text-sm p-3 rounded-xl border border-red-100">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => { setError(''); setStep(2) }}
              className="btn-secondary flex-1 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex-1 py-3 font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Placing Order…
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Confirm &amp; Pay (Escrow)
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
