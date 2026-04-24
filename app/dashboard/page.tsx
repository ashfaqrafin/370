'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Truck } from 'lucide-react'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.push('/login')
      return
    }

    const role = session.user.activeRole
    if (role === 'ADMIN') router.replace('/admin')
    else if (role === 'COURIER') router.replace('/courier')
    else router.replace('/sender')
  }, [session, status, router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 mb-6">
          <div className="bg-orange-500 text-white p-2.5 rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <span className="font-extrabold text-2xl text-gray-900">UrbanLogix</span>
        </div>
        <div className="flex justify-center mb-4">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-gray-500 font-medium">Redirecting to your dashboard...</p>
        <p className="text-gray-400 text-sm mt-1">
          {session?.user?.activeRole
            ? `Logged in as ${session.user.activeRole.toLowerCase()}`
            : 'Checking session...'}
        </p>
      </div>
    </div>
  )
}
