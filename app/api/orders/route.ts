import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')

    let whereClause: any = {}

    if (session.user.activeRole === 'SENDER' && session.user.senderID) {
      whereClause.senderID = session.user.senderID
    } else if (session.user.activeRole === 'COURIER' && session.user.courierID) {
      whereClause.courierID = session.user.courierID
    }

    if (status) whereClause.orderStatus = status

    const orders = await prisma.deliveryOrder.findMany({
      where: whereClause,
      include: {
        parcel: true,
        sender: { include: { user: true } },
        courier: { include: { user: true } },
        pickupHub: true,
        dropHub: true,
        milestones: { orderBy: { changedAt: 'asc' } },
        transaction: true,
        ratings: true,
      },
      orderBy: { placedAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Orders GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.activeRole !== 'SENDER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      weightKG,
      dimensionsCM,
      itemType,
      isFragile,
      isPerishable,
      requiresCertified,
      pickupHubID,
      dropHubID,
      urgencyFactor,
    } = await req.json()

    const pickupHub = await prisma.urbanHub.findUnique({
      where: { hubID: pickupHubID },
      include: { zone: true },
    })
    const dropHub = await prisma.urbanHub.findUnique({
      where: { hubID: dropHubID },
    })

    if (!pickupHub || !dropHub) {
      return NextResponse.json({ error: 'Invalid hub selection' }, { status: 400 })
    }

    const needsCertified = requiresCertified || pickupHub.zone.isInterCity

    // Haversine distance calculation
    const R = 6371
    const dLat = ((dropHub.latitude - pickupHub.latitude) * Math.PI) / 180
    const dLon = ((dropHub.longitude - pickupHub.longitude) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((pickupHub.latitude * Math.PI) / 180) *
        Math.cos((dropHub.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2
    const distanceKM = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    const now = new Date()
    const multiplier = await prisma.incentiveMultiplier.findFirst({
      where: {
        zoneID: pickupHub.zoneID,
        isActive: true,
        startTime: { lte: now },
        endTime: { gte: now },
      },
    })

    const baseFee = 50 + weightKG * 30 + distanceKM * 5
    const quotedFee = Math.round(
      baseFee * (urgencyFactor ?? 1.0) * (multiplier?.factor ?? 1.0)
    )

    const result = await prisma.$transaction(async (tx) => {
      const parcel = await tx.parcel.create({
        data: {
          weightKG,
          dimensionsCM,
          itemType,
          isFragile: isFragile ?? false,
          isPerishable: isPerishable ?? false,
          requiresCertified: needsCertified,
        },
      })

      const order = await tx.deliveryOrder.create({
        data: {
          senderID: session.user.senderID!,
          parcelID: parcel.parcelID,
          pickupHubID,
          dropHubID,
          urgencyFactor: urgencyFactor ?? 1.0,
          quotedFee,
          paymentStatus: 'PENDING',
          orderStatus: 'PENDING',
        },
      })

      await tx.trackingMilestone.create({
        data: {
          orderID: order.orderID,
          status: 'PENDING',
          notes: 'Order placed successfully',
        },
      })

      await tx.transaction.create({
        data: {
          orderID: order.orderID,
          amount: quotedFee,
          status: 'HELD',
          platformFee: Math.round(quotedFee * 0.15),
          courierPayout: Math.round(quotedFee * 0.85),
        },
      })

      const updatedOrder = await tx.deliveryOrder.update({
        where: { orderID: order.orderID },
        data: { paymentStatus: 'HELD' },
      })

      return updatedOrder
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Order POST error:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
