import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const user = await prisma.user.findUnique({
      where: { userID: session.user.id },
      include: {
        sender: { include: { preferredZone: true } },
        courier: { include: { currentZone: true } },
      },
    })

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    return NextResponse.json(user)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { phone, defaultPickupAddr, vehicleType, isAvailable } = await req.json()

    await prisma.user.update({
      where: { userID: session.user.id },
      data: { phone },
    })

    if (session.user.senderID && defaultPickupAddr !== undefined) {
      await prisma.sender.update({
        where: { senderID: session.user.senderID },
        data: { defaultPickupAddr },
      })
    }

    if (session.user.courierID) {
      await prisma.freelanceCourier.update({
        where: { courierID: session.user.courierID },
        data: {
          ...(vehicleType !== undefined && { vehicleType }),
          ...(isAvailable !== undefined && { isAvailable }),
        },
      })
    }

    return NextResponse.json({ message: 'Profile updated' })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
