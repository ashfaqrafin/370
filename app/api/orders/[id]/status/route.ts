import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const STATUS_FLOW = ['PENDING', 'ASSIGNED', 'HUB_SORTING', 'OUT_FOR_DELIVERY', 'DELIVERED']

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { status, notes, locationLat, locationLng } = await req.json()

    if (!status || !STATUS_FLOW.includes(status)) {
      return NextResponse.json({ error: 'Invalid status value' }, { status: 400 })
    }

    const order = await prisma.deliveryOrder.findUnique({ where: { orderID: id } })
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    // Couriers can only update their own orders; admins can update any
    if (
      session.user.activeRole === 'COURIER' &&
      order.courierID !== session.user.courierID
    ) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Enforce forward-only status progression for non-admins
    if (session.user.activeRole !== 'ADMIN') {
      const currentIndex = STATUS_FLOW.indexOf(order.orderStatus)
      const nextIndex = STATUS_FLOW.indexOf(status)
      if (nextIndex !== currentIndex + 1) {
        return NextResponse.json(
          { error: `Cannot transition from ${order.orderStatus} to ${status}` },
          { status: 400 }
        )
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.deliveryOrder.update({
        where: { orderID: id },
        data: { orderStatus: status },
      })

      await tx.trackingMilestone.create({
        data: {
          orderID: id,
          status,
          notes: notes ?? null,
          locationLat: locationLat ?? null,
          locationLng: locationLng ?? null,
        },
      })

      // On delivery: release escrow, credit courier wallet, write ledger entry
      if (status === 'DELIVERED') {
        const txn = await tx.transaction.findUnique({ where: { orderID: id } })

        if (txn && txn.status !== 'RELEASED') {
          await tx.transaction.update({
            where: { transactionID: txn.transactionID },
            data: { status: 'RELEASED', releasedAt: new Date() },
          })

          await tx.deliveryOrder.update({
            where: { orderID: id },
            data: { paymentStatus: 'RELEASED' },
          })

          if (order.courierID) {
            await tx.courierLedger.create({
              data: {
                courierID: order.courierID,
                transactionID: txn.transactionID,
                amount: txn.courierPayout,
                entryType: 'CREDIT',
              },
            })

            await tx.freelanceCourier.update({
              where: { courierID: order.courierID },
              data: { walletBalance: { increment: txn.courierPayout } },
            })
          }
        }
      }

      return updatedOrder
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Status update error:', error)
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 })
  }
}
