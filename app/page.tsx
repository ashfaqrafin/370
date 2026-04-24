"use client";
import Link from "next/link";
import {
  Truck,
  Package,
  MapPin,
  Star,
  Lock,
  Zap,
  ArrowRight,
  CheckCircle,
  TrendingUp,
  Clock,
  Users,
  Navigation,
} from "lucide-react";

export default function LandingPage() {
  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Dynamic Pricing Engine",
      desc: "AI-powered pricing based on weight, distance, and urgency factor. Real-time adjustments based on courier availability in each zone.",
      color: "bg-orange-50 text-orange-600",
    },
    {
      icon: <Navigation className="w-6 h-6" />,
      title: "Real-Time Milestone Tracking",
      desc: "Live status updates from Pending → Hub Sorting → Out for Delivery → Delivered with precise GPS timestamps.",
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Smart Hub Allocation",
      desc: "Auto-assigns your parcel to the nearest urban hub based on GPS coordinates, optimizing last-mile delivery.",
      color: "bg-green-50 text-green-600",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Crowdsourced Incentives",
      desc: "Peak Hour and Weather multipliers reward couriers for taking deliveries during high-demand periods.",
      color: "bg-purple-50 text-purple-600",
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: "Trust Score & Reputation",
      desc: "Weighted feedback from senders and recipients builds a courier's Trust Index, unlocking high-value deliveries.",
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      icon: <Lock className="w-6 h-6" />,
      title: "Escrow Payment Protection",
      desc: "Funds are held securely and only released to couriers when delivery is confirmed — full financial protection.",
      color: "bg-red-50 text-red-600",
    },
  ];

  const senderSteps = [
    {
      step: "01",
      title: "Describe Your Parcel",
      desc: "Enter weight, dimensions, item type, and any fragile or perishable flags.",
    },
    {
      step: "02",
      title: "Get Instant Quote",
      desc: "Our dynamic pricing engine calculates the fee based on distance and urgency.",
    },
    {
      step: "03",
      title: "Track in Real-Time",
      desc: "Follow every milestone from hub sorting to doorstep delivery.",
    },
  ];

  const courierSteps = [
    {
      step: "01",
      title: "Register & Get Verified",
      desc: "Create your courier profile, add your vehicle, and get certified for premium deliveries.",
    },
    {
      step: "02",
      title: "Accept Orders on Your Route",
      desc: "Browse available deliveries in your zone and accept ones that fit your commute.",
    },
    {
      step: "03",
      title: "Deliver & Earn",
      desc: "Complete the delivery and funds are released from escrow instantly to your wallet.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-orange-500 text-white p-2 rounded-xl">
                <Truck className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-gray-900">
                UrbanLogix
              </span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a
                href="#features"
                className="text-gray-600 hover:text-orange-500 text-sm font-medium transition-colors"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="text-gray-600 hover:text-orange-500 text-sm font-medium transition-colors"
              >
                How It Works
              </a>
              <a
                href="#coverage"
                className="text-gray-600 hover:text-orange-500 text-sm font-medium transition-colors"
              >
                Coverage
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-gray-600 hover:text-gray-900 text-sm font-medium transition-colors px-3 py-2"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-blue-50 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div>
              <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
                <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                Crowdsourced Courier Network — Live in Dhaka
              </div>
              <h1 className="text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                Deliver <span className="text-orange-500">Smarter.</span>
                <br />
                Earn <span className="text-orange-500">More.</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Urban Logistics connects everyday commuters with senders who
                need packages delivered. Real-time tracking, escrow-protected
                payments, and AI-powered pricing — all in one platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-4 rounded-2xl text-base transition-all shadow-lg shadow-orange-200 hover:shadow-orange-300"
                >
                  Start Sending <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/register?role=courier"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-800 font-bold px-8 py-4 rounded-2xl text-base border-2 border-gray-200 transition-all"
                >
                  Become a Courier <Truck className="w-5 h-5" />
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6">
                <div className="flex -space-x-2">
                  {["🧑", "👩", "👨", "🧑"].map((emoji, i) => (
                    <div
                      key={i}
                      className="w-9 h-9 rounded-full bg-orange-100 border-2 border-white flex items-center justify-center text-sm"
                    >
                      {emoji}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-600">
                  <span className="font-bold text-gray-900">500+</span> active
                  couriers earning daily
                </p>
              </div>
            </div>

            {/* Right – live dashboard card */}
            <div className="relative">
              <div className="bg-white rounded-3xl shadow-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-800">Live Deliveries</h3>
                  <span className="flex items-center gap-1.5 text-green-600 text-xs font-semibold">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Live
                  </span>
                </div>
                {[
                  {
                    id: "#ORD-4821",
                    from: "Motijheel Hub",
                    to: "Gulshan-2",
                    status: "Out for Delivery",
                    color: "bg-orange-100 text-orange-700",
                  },
                  {
                    id: "#ORD-4819",
                    from: "Mirpur Sort",
                    to: "Dhanmondi",
                    status: "Hub Sorting",
                    color: "bg-purple-100 text-purple-700",
                  },
                  {
                    id: "#ORD-4815",
                    from: "Inter-City Gate",
                    to: "Chittagong",
                    status: "Delivered",
                    color: "bg-green-100 text-green-700",
                  },
                ].map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                  >
                    <div>
                      <p className="text-xs font-bold text-gray-800">
                        {ord.id}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {ord.from} → {ord.to}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-lg ${ord.color}`}
                    >
                      {ord.status}
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Today&apos;s Revenue
                  </span>
                  <span className="font-extrabold text-gray-900 text-sm">
                    ৳48,320
                  </span>
                </div>
              </div>
              {/* floating badge */}
              <div className="absolute -top-4 -right-4 bg-orange-500 text-white text-xs font-bold px-4 py-2 rounded-2xl shadow-lg whitespace-nowrap">
                ৳1.5× Peak Multiplier 🔥
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                value: "10K+",
                label: "Total Deliveries",
                icon: <Package className="w-5 h-5" />,
              },
              {
                value: "500+",
                label: "Active Couriers",
                icon: <Users className="w-5 h-5" />,
              },
              {
                value: "15",
                label: "Urban Zones",
                icon: <MapPin className="w-5 h-5" />,
              },
              {
                value: "98%",
                label: "On-Time Rate",
                icon: <Clock className="w-5 h-5" />,
              },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="flex justify-center mb-2 text-orange-400">
                  {stat.icon}
                </div>
                <div className="text-3xl font-extrabold text-white">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
              Everything You Need
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Nine core features engineered for urban logistics — from dynamic
              pricing to geo-fenced zone compliance.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group p-6 rounded-2xl border border-gray-100 hover:border-orange-200 hover:shadow-lg transition-all duration-300 bg-white"
              >
                <div
                  className={`inline-flex p-3 rounded-xl ${feature.color} mb-4 group-hover:scale-110 transition-transform duration-200`}
                >
                  {feature.icon}
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600">
              Simple for senders. Rewarding for couriers.
            </p>
          </div>
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Senders */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-orange-500 text-white p-2.5 rounded-xl">
                  <Package className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">For Senders</h3>
              </div>
              <div className="space-y-6">
                {senderSteps.map((step) => (
                  <div key={step.step} className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center font-bold text-sm">
                      {step.step}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1">
                        {step.title}
                      </h4>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 mt-8 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                Send a Package <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Couriers */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-gray-900 text-white p-2.5 rounded-xl">
                  <Truck className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">
                  For Couriers
                </h3>
              </div>
              <div className="space-y-6">
                {courierSteps.map((step) => (
                  <div key={step.step} className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-gray-100 text-gray-700 rounded-2xl flex items-center justify-center font-bold text-sm">
                      {step.step}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1">
                        {step.title}
                      </h4>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                href="/register?role=courier"
                className="inline-flex items-center gap-2 mt-8 bg-gray-900 hover:bg-gray-800 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                Start Earning <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Zone Coverage ── */}
      <section id="coverage" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
              Zone Coverage
            </h2>
            <p className="text-lg text-gray-600">
              Zone-based geo-fencing ensures the right courier for every
              delivery type.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                type: "Urban",
                emoji: "🏙️",
                desc: "Standard couriers. Fast inner-city delivery. Peak-hour multipliers active.",
                zones: ["Dhaka Central", "Gulshan", "Dhanmondi", "Motijheel"],
                border: "border-orange-200",
                bg: "bg-orange-50",
                badge: "bg-orange-100 text-orange-700",
              },
              {
                type: "Suburban",
                emoji: "🏘️",
                desc: "Standard and certified couriers. Extended delivery radius.",
                zones: ["Mirpur", "Uttara", "Mohammadpur", "Demra"],
                border: "border-blue-200",
                bg: "bg-blue-50",
                badge: "bg-blue-100 text-blue-700",
              },
              {
                type: "Inter-City",
                emoji: "🛣️",
                desc: "Certified couriers only. Weather multipliers active. High-risk item certified.",
                zones: ["Dhaka–Chittagong", "Dhaka–Sylhet", "Dhaka–Rajshahi"],
                border: "border-purple-200",
                bg: "bg-purple-50",
                badge: "bg-purple-100 text-purple-700",
              },
            ].map((zone) => (
              <div
                key={zone.type}
                className={`rounded-2xl border-2 p-6 ${zone.border} ${zone.bg}`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">{zone.emoji}</span>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {zone.type} Zone
                  </h3>
                </div>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {zone.desc}
                </p>
                <div className="flex flex-wrap gap-2">
                  {zone.zones.map((z) => (
                    <span
                      key={z}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${zone.badge}`}
                    >
                      {z}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing tease ── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
                  Transparent, Dynamic Pricing
                </h2>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  No hidden fees. Our pricing engine calculates your delivery
                  cost in real-time based on weight, distance, urgency factor,
                  and active zone multipliers.
                </p>
                <ul className="space-y-2">
                  {[
                    "Base rate + weight fee + distance fee",
                    "Urgency multiplier: 1× Standard / 1.5× Express / 2× Urgent",
                    "Peak Hour & Weather bonuses for couriers",
                    "15% platform fee, 85% goes to courier",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-gray-700"
                    >
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Sample Estimate
                </p>
                {[
                  { label: "Base Rate", value: "৳50" },
                  { label: "Weight (2.5 kg × ৳30)", value: "৳75" },
                  { label: "Distance (5 km × ৳5)", value: "৳25" },
                  { label: "Urgency Factor (1.5×)", value: "×1.5" },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between text-sm">
                    <span className="text-gray-500">{row.label}</span>
                    <span className="font-semibold text-gray-800">
                      {row.value}
                    </span>
                  </div>
                ))}
                <div className="border-t border-gray-200 pt-3 flex justify-between">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="text-xl font-extrabold text-orange-600">
                    ৳225
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20 bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-orange-100 text-lg mb-8">
            Join thousands of senders and couriers on the most trusted urban
            delivery network.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/register"
              className="bg-white text-orange-600 hover:bg-orange-50 font-bold px-8 py-4 rounded-2xl text-base transition-all inline-flex items-center justify-center gap-2"
            >
              Create Free Account <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/login"
              className="bg-orange-600 hover:bg-orange-700 border-2 border-orange-400 text-white font-bold px-8 py-4 rounded-2xl text-base transition-all inline-flex items-center justify-center"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="bg-orange-500 text-white p-1.5 rounded-lg">
                <Truck className="w-4 h-4" />
              </div>
              <span className="font-bold text-white text-lg">UrbanLogix</span>
            </div>
            <p className="text-sm text-center">
              © 2025 Urban Logistics &amp; Crowdsourced Courier Network. All
              rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">
                Privacy
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Terms
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
