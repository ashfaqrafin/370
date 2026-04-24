import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.activeRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const [
      totalOrders,
      deliveredOrders,
      totalRevenue,
      totalCouriers,
      totalSenders,
      recentOrders,
      ordersByStatus,
      hubStats,
      zoneStats,
    ] = await Promise.all([
      prisma.deliveryOrder.count(),
      prisma.deliveryOrder.count({ where: { orderStatus: 'DELIVERED' } }),
      prisma.transaction.aggregate({ _sum: { amount: true } }),
      prisma.freelanceCourier.count(),
      prisma.sender.count(),
      prisma.deliveryOrder.findMany({
        take: 10,
        orderBy: { placedAt: 'desc' },
        include: {
          sender: { include: { user: true } },
          courier: { include: { user: true } },
          parcel: true,
          pickupHub: true,
          dropHub: true,
        },
      }),
      prisma.deliveryOrder.groupBy({
        by: ['orderStatus'],
        _count: { orderID: true },
      }),
      prisma.urbanHub.findMany({
        include: { zone: true, pickupOrders: true, dropOrders: true },
      }),
      prisma.zone.findMany({
        include: {
          hubs: true,
          _count: { select: { hubs: true } },
          multipliers: { where: { isActive: true } },
        },
      }),
    ])

    return NextResponse.json({
      totalOrders,
      deliveredOrders,
      totalRevenue: totalRevenue._sum.amount ?? 0,
      totalCouriers,
      totalSenders,
      recentOrders,
      ordersByStatus,
      hubStats,
      zoneStats,
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
