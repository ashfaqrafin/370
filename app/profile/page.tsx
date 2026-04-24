'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import {
  User,
  Truck,
  Package,
  Save,
  CheckCircle,
  AlertCircle,
  Star,
  Shield,
  Wallet,
  Phone,
  Mail,
  MapPin,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'

function formatCurrency(amount: number | string): string {
  return `৳${Number(amount).toFixed(2)}`
}

export default function ProfilePage() {
  const { data: session } = useSession()

  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    phone: '',
    defaultPickupAddr: '',
    vehicleType: '',
    isAvailable: true,
  })

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => r.json())
      .then((data) => {
        setProfile(data)
        setForm({
          phone: data.phone ?? '',
          defaultPickupAddr: data.sender?.defaultPickupAddr ?? '',
          vehicleType: data.courier?.vehicleType ?? '',
          isAvailable: data.courier?.isAvailable ?? true,
        })
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load profile')
        setLoading(false)
      })
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)

    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setSaving(false)

    if (res.ok) {
      setSaved(true)
      // Reload profile to reflect changes
      const updated = await fetch('/api/profile').then((r) => r.json())
      setProfile(updated)
      setTimeout(() => setSaved(false), 3000)
    } else {
      const data = await res.json()
      setError(data.error ?? 'Failed to save changes')
    }
  }

  function update<K extends keyof typeof form>(field: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  const role = session?.user?.activeRole ?? 'SENDER'

  const roleConfig = {
    ADMIN: {
      label: 'Administrator',
      emoji: '⚙️',
      color: 'bg-purple-100 text-purple-700 border-purple-200',
      bannerColor: 'from-purple-600 to-purple-700',
    },
    COURIER: {
      label: 'Freelance Courier',
      emoji: '🚴',
      color: 'bg-blue-100 text-blue-700 border-blue-200',
      bannerColor: 'from-blue-600 to-blue-700',
    },
    SENDER: {
      label: 'Sender',
      emoji: '📦',
      color: 'bg-orange-100 text-orange-700 border-orange-200',
      bannerColor: 'from-orange-500 to-orange-600',
    },
  }
  const rc = roleConfig[role as keyof typeof roleConfig] ?? roleConfig.SENDER

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-5 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-xl w-40" />
        <div className="h-36 bg-gray-100 rounded-2xl" />
        <div className="h-72 bg-gray-100 rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* ── Page header ── */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Profile Settings</h1>
        <p className="text-gray-500 text-sm mt-1">
          Manage your account information and preferences
        </p>
      </div>

      {/* ── Role banner ── */}
      <div
        className={`bg-gradient-to-r ${rc.bannerColor} rounded-2xl p-6 text-white shadow-lg`}
      >
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0">
            {rc.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <p className="font-extrabold text-xl text-white">
                {profile?.email ?? '—'}
              </p>
              <span className="text-xs font-bold bg-white/20 text-white px-3 py-1 rounded-full border border-white/30">
                {rc.label}
              </span>
            </div>
            <p className="text-white/70 text-sm mt-1">
              {profile?.phone ?? 'No phone number added'}
            </p>
            <p className="text-white/60 text-xs mt-1">
              Member since{' '}
              {profile?.createdAt
                ? new Date(profile.createdAt).toLocaleDateString('en-BD', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })
                : '—'}
            </p>
          </div>
        </div>

        {/* Role-specific stats */}
        {role === 'COURIER' && profile?.courier && (
          <div className="mt-5 pt-5 border-t border-white/20 grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-extrabold text-white">
                {formatCurrency(profile.courier.walletBalance)}
              </p>
              <p className="text-white/70 text-xs mt-0.5">Wallet Balance</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-white">
                ⭐ {Number(profile.courier.trustIndex ?? 0).toFixed(1)}
              </p>
              <p className="text-white/70 text-xs mt-0.5">Trust Index</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-white">
                {profile.courier.certificationLevel === 'CERTIFIED' ? '🛡️' : '⭐'}
              </p>
              <p className="text-white/70 text-xs mt-0.5">
                {profile.courier.certificationLevel === 'CERTIFIED'
                  ? 'Certified'
                  : 'Standard'}
              </p>
            </div>
          </div>
        )}

        {role === 'SENDER' && profile?.sender && (
          <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-3">
            <MapPin className="w-4 h-4 text-white/60 flex-shrink-0" />
            <p className="text-white/70 text-sm">
              Default pickup:{' '}
              <span className="text-white font-medium">
                {profile.sender.defaultPickupAddr ?? 'Not set'}
              </span>
            </p>
          </div>
        )}
      </div>

      {/* ── Edit Form ── */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Info Card */}
        <div className="card space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
            <div className="bg-orange-100 text-orange-600 p-2 rounded-xl">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-gray-900">Personal Information</h2>
              <p className="text-xs text-gray-400">Your basic account details</p>
            </div>
          </div>

          {/* Email (read-only) */}
          <div>
            <label className="label flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gray-400" />
              Email Address
            </label>
            <div className="relative">
              <input
                value={profile?.email ?? ''}
                disabled
                className="input bg-gray-50 text-gray-400 cursor-not-allowed pr-24"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">
                Read-only
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1 pl-1">
              Email address cannot be changed after registration
            </p>
          </div>

          {/* Phone */}
          <div>
            <label className="label flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-gray-400" />
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="input"
              placeholder="+880XXXXXXXXXX"
              autoComplete="tel"
            />
          </div>
        </div>

        {/* Sender-specific Card */}
        {role === 'SENDER' && (
          <div className="card space-y-5">
            <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
              <div className="bg-orange-100 text-orange-600 p-2 rounded-xl">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-extrabold text-gray-900">Sender Preferences</h2>
                <p className="text-xs text-gray-400">
                  Default settings for placing delivery orders
                </p>
              </div>
            </div>

            <div>
              <label className="label flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                Default Pickup Address
              </label>
              <input
                value={form.defaultPickupAddr}
                onChange={(e) => update('defaultPickupAddr', e.target.value)}
                className="input"
                placeholder="e.g. 45 Dhanmondi Lake Rd, Dhaka 1209"
              />
              <p className="text-xs text-gray-400 mt-1 pl-1">
                This address is pre-filled when you create a new delivery order
              </p>
            </div>

            {profile?.sender?.preferredZone && (
              <div>
                <label className="label">Preferred Zone</label>
                <input
                  value={profile.sender.preferredZone?.zoneName ?? '—'}
                  disabled
                  className="input bg-gray-50 text-gray-500 cursor-not-allowed"
                />
                <p className="text-xs text-gray-400 mt-1 pl-1">
                  Zone preference is set automatically based on your pickup location
                </p>
              </div>
            )}

            {/* Billing info display */}
            {profile?.sender?.billingInfo && (
              <div className="bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-3">
                <span className="text-xl">💳</span>
                <div>
                  <p className="text-sm font-bold text-green-800">Payment Method</p>
                  <p className="text-xs text-green-600 mt-0.5">{profile.sender.billingInfo}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Courier-specific Card */}
        {role === 'COURIER' && (
          <div className="card space-y-5">
            <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
              <div className="bg-blue-100 text-blue-600 p-2 rounded-xl">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-extrabold text-gray-900">Courier Settings</h2>
                <p className="text-xs text-gray-400">
                  Your delivery preferences and availability
                </p>
              </div>
            </div>

            {/* Vehicle type */}
            <div>
              <label className="label">Vehicle Type</label>
              <select
                value={form.vehicleType}
                onChange={(e) => update('vehicleType', e.target.value)}
                className="input"
              >
                <option value="">Select your vehicle…</option>
                {[
                  'Bicycle',
                  'Motorcycle',
                  'Car',
                  'Van',
                  'Rickshaw',
                  'Electric Scooter',
                  'Walking (on foot)',
                ].map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            {/* Certification level (read-only) */}
            <div>
              <label className="label flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-gray-400" />
                Certification Level
              </label>
              <div
                className={`rounded-xl border p-4 flex items-center gap-3 ${
                  profile?.courier?.certificationLevel === 'CERTIFIED'
                    ? 'bg-green-50 border-green-200'
                    : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div
                  className={`text-2xl flex-shrink-0 ${
                    profile?.courier?.certificationLevel === 'CERTIFIED'
                      ? 'text-green-600'
                      : 'text-yellow-600'
                  }`}
                >
                  {profile?.courier?.certificationLevel === 'CERTIFIED' ? '🛡️' : '⭐'}
                </div>
                <div className="flex-1">
                  <p
                    className={`text-sm font-bold ${
                      profile?.courier?.certificationLevel === 'CERTIFIED'
                        ? 'text-green-800'
                        : 'text-yellow-800'
                    }`}
                  >
                    {profile?.courier?.certificationLevel === 'CERTIFIED'
                      ? 'Certified Courier'
                      : 'Standard Courier'}
                  </p>
                  <p
                    className={`text-xs mt-0.5 ${
                      profile?.courier?.certificationLevel === 'CERTIFIED'
                        ? 'text-green-600'
                        : 'text-yellow-600'
                    }`}
                  >
                    {profile?.courier?.certificationLevel === 'CERTIFIED'
                      ? 'You can accept all deliveries including inter-city and high-value routes.'
                      : 'Contact admin to upgrade. Certified status unlocks inter-city and high-value deliveries.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Trust Index (read-only) */}
            <div>
              <label className="label flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-gray-400" />
                Trust Index
              </label>
              <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <p className="text-2xl font-extrabold text-gray-900">
                      {Number(profile?.courier?.trustIndex ?? 0).toFixed(1)}
                    </p>
                    <p className="text-gray-500 text-sm font-medium">/ 5.0</p>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`text-lg ${
                          star <= Math.round(profile?.courier?.trustIndex ?? 0)
                            ? 'text-yellow-400'
                            : 'text-gray-200'
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                {/* Trust index bar */}
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      (profile?.courier?.trustIndex ?? 0) >= 4.5
                        ? 'bg-green-500'
                        : (profile?.courier?.trustIndex ?? 0) >= 3.0
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                    }`}
                    style={{
                      width: `${((profile?.courier?.trustIndex ?? 0) / 5) * 100}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {(profile?.courier?.trustIndex ?? 0) >= 4.5
                    ? '🏆 Excellent! You're in the top tier of couriers.'
                    : (profile?.courier?.trustIndex ?? 0) >= 3.5
                      ? '👍 Good standing. Keep delivering and collecting ratings!'
                      : '📈 Keep completing deliveries to improve your trust score.'}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Calculated from weighted sender (60%) and recipient (40%) ratings
                </p>
              </div>
            </div>

            {/* Wallet (read-only) */}
            <div>
              <label className="label flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-gray-400" />
                Wallet Balance
              </label>
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-2xl font-extrabold text-green-700">
                    {formatCurrency(profile?.courier?.walletBalance ?? 0)}
                  </p>
                  <p className="text-xs text-green-600 mt-0.5">
                    Available for withdrawal
                  </p>
                </div>
                <div className="text-3xl">💚</div>
              </div>
            </div>

            {/* Availability toggle */}
            <div>
              <label className="label">Availability Status</label>
              <div
                className={`rounded-xl border-2 p-4 flex items-center justify-between cursor-pointer transition-all ${
                  form.isAvailable
                    ? 'bg-green-50 border-green-300'
                    : 'bg-gray-50 border-gray-200'
                }`}
                onClick={() => update('isAvailable', !form.isAvailable)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                      form.isAvailable ? 'bg-green-100' : 'bg-gray-100'
                    }`}
                  >
                    {form.isAvailable ? (
                      <ToggleRight className="w-5 h-5 text-green-600" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        form.isAvailable ? 'text-green-800' : 'text-gray-700'
                      }`}
                    >
                      {form.isAvailable ? 'Available for Orders' : 'Currently Offline'}
                    </p>
                    <p
                      className={`text-xs mt-0.5 ${
                        form.isAvailable ? 'text-green-600' : 'text-gray-400'
                      }`}
                    >
                      {form.isAvailable
                        ? 'New orders will appear in your Available Orders list'
                        : 'You won't receive new order assignments while offline'}
                    </p>
                  </div>
                </div>
                {/* Toggle pill */}
                <div
                  className={`w-12 h-6 rounded-full transition-colors flex-shrink-0 flex items-center px-0.5 ${
                    form.isAvailable ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                      form.isAvailable ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Current zone */}
            {profile?.courier?.currentZone && (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3">
                <MapPin className="w-5 h-5 text-blue-500 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold text-blue-800">Current Zone</p>
                  <p className="text-xs text-blue-600 mt-0.5">
                    {profile.courier.currentZone.zoneName} —{' '}
                    {profile.courier.currentZone.cityName}
                    {profile.courier.currentZone.isInterCity && (
                      <span className="ml-2 font-semibold">🛣️ Inter-City</span>
                    )}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Admin Info Card */}
        {role === 'ADMIN' && (
          <div className="card space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
              <div className="bg-purple-100 text-purple-600 p-2 rounded-xl">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-extrabold text-gray-900">Administrator Account</h2>
                <p className="text-xs text-gray-400">
                  Full platform access and analytics
                </p>
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-100 rounded-2xl p-5 space-y-3">
              <p className="text-sm font-bold text-purple-800">Admin Capabilities</p>
              <ul className="space-y-2">
                {[
                  'View all orders across the platform',
                  'Access real-time analytics and revenue data',
                  'Manage urban hubs and zone assignments',
                  'Monitor courier performance and trust scores',
                  'Oversee escrow payment system and transactions',
                ].map((capability) => (
                  <li key={capability} className="flex items-start gap-2 text-sm text-purple-700">
                    <CheckCircle className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                    {capability}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 bg-red-50 text-red-700 text-sm p-4 rounded-xl border border-red-100">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Success */}
        {saved && (
          <div className="flex items-center gap-2 bg-green-50 text-green-700 text-sm p-4 rounded-xl border border-green-200">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>Profile updated successfully!</span>
          </div>
        )}

        {/* Save button */}
        <button
          type="submit"
          disabled={saving}
          className="btn-primary w-full py-3 text-base font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving Changes…
            </>
          ) : saved ? (
            <>
              <CheckCircle className="w-5 h-5" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Changes
            </>
          )}
        </button>
      </form>

      {/* ── Danger zone ── */}
      <div className="card border-red-100 space-y-4">
        <h2 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          Account Information
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Account ID</span>
            <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
              {session?.user?.id?.slice(-12) ?? '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Role</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${rc.color}`}>
              {rc.label}
            </span>
          </div>
          {session?.user?.senderID && (
            <div className="flex justify-between">
              <span className="text-gray-500">Sender ID</span>
              <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                {session.user.senderID.slice(-12)}
              </span>
            </div>
          )}
          {session?.user?.courierID && (
            <div className="flex justify-between">
              <span className="text-gray-500">Courier ID</span>
              <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                {session.user.courierID.slice(-12)}
              </span>
            </div>
          )}
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          To delete your account or change your email address, please contact platform support.
          All data is handled per our privacy policy.
        </p>
      </div>
    </div>
  )
}
