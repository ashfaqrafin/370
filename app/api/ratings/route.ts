import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { orderID, score, comment } = await req.json()

    if (!orderID || !score) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Prevent duplicate ratings
    const existing = await prisma.rating.findFirst({
      where: { orderID, raterUserID: session.user.id }
    })
    if (existing) return NextResponse.json({ error: 'Already rated' }, { status: 400 })

    const weightedContrib = score * (session.user.activeRole === 'SENDER' ? 0.6 : 0.4)

    const rating = await prisma.rating.create({
      data: {
        orderID,
        raterUserID: session.user.id,
        raterRole: session.user.activeRole,
        score,
        weightedContrib,
        comment,
      }
    })

    // Update courier trust index
    const order = await prisma.deliveryOrder.findUnique({
      where: { orderID },
      select: { courierID: true },
    })

    if (order?.courierID) {
      const allRatings = await prisma.rating.findMany({
        where: { order: { courierID: order.courierID } }
      })
      const totalWeight = allRatings.reduce((sum, r) => sum + r.weightedContrib, 0)
      const totalRatings = allRatings.length
      const trustIndex = totalRatings > 0 ? Math.min(5, totalWeight / totalRatings) : 5

      await prisma.freelanceCourier.update({
        where: { courierID: order.courierID },
        data: { trustIndex }
      })
    }

    return NextResponse.json(rating, { status: 201 })
  } catch (error) {
    console.error('Rating POST error:', error)
    return NextResponse.json({ error: 'Failed to submit rating' }, { status: 500 })
  }
}
