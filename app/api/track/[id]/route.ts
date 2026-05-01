import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const order = await prisma.deliveryOrder.findUnique({
      where: { orderID: id },
      include: {
        parcel: true,
        pickupHub: true,
        dropHub: true,
        milestones: { orderBy: { changedAt: 'asc' } },
        courier: {
          select: {
            vehicleType: true,
            trustIndex: true,
            user: { select: { phone: true } },
          },
        },
      },
    })

    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    return NextResponse.json(order)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tracking info' }, { status: 500 })
  }
}
