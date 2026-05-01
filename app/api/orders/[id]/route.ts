import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const order = await prisma.deliveryOrder.findUnique({
      where: { orderID: id },
      include: {
        parcel: true,
        sender: { include: { user: true } },
        courier: { include: { user: true } },
        pickupHub: { include: { zone: true } },
        dropHub: { include: { zone: true } },
        milestones: { orderBy: { changedAt: 'asc' } },
        transaction: true,
        ratings: { include: { rater: true } },
      },
    })

    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    return NextResponse.json(order)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 })
  }
}
