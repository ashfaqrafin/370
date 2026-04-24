import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.activeRole !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const courier = await prisma.freelanceCourier.findUnique({
      where: { courierID: session.user.courierID! },
    })

    const orders = await prisma.deliveryOrder.findMany({
      where: {
        orderStatus: 'PENDING',
        courierID: null,
        ...(courier?.certificationLevel !== 'CERTIFIED'
          ? {
              parcel: { requiresCertified: false },
            }
          : {}),
      },
      include: {
        parcel: true,
        sender: { include: { user: true } },
        pickupHub: { include: { zone: true } },
        dropHub: true,
      },
      orderBy: { placedAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Available orders error:', error)
    return NextResponse.json({ error: 'Failed to fetch available orders' }, { status: 500 })
  }
}
