import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)
    if (!session || session.user.activeRole !== 'COURIER' || !session.user.courierID) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const order = await prisma.deliveryOrder.findUnique({
      where: { orderID: id },
      include: {
        parcel: true,
        pickupHub: { include: { zone: true } },
      },
    })

    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    if (order.orderStatus !== 'PENDING') {
      return NextResponse.json({ error: 'Order no longer available' }, { status: 400 })
    }

    const courier = await prisma.freelanceCourier.findUnique({
      where: { courierID: session.user.courierID },
    })

    if (!courier) return NextResponse.json({ error: 'Courier not found' }, { status: 404 })

    // Check certification requirement for high-risk or inter-city deliveries
    if (order.parcel.requiresCertified && courier.certificationLevel !== 'CERTIFIED') {
      return NextResponse.json(
        { error: 'This delivery requires a certified courier' },
        { status: 403 }
      )
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.deliveryOrder.update({
        where: { orderID: id },
        data: {
          courierID: session.user.courierID,
          orderStatus: 'ASSIGNED',
        },
      })

      await tx.trackingMilestone.create({
        data: {
          orderID: id,
          status: 'ASSIGNED',
          notes: 'Courier accepted the delivery',
        },
      })

      return updatedOrder
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Accept order error:', error)
    return NextResponse.json({ error: 'Failed to accept order' }, { status: 500 })
  }
}
