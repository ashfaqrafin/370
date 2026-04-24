import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user.courierID) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const [courier, ledger] = await Promise.all([
      prisma.freelanceCourier.findUnique({
        where: { courierID: session.user.courierID },
        include: { currentZone: true },
      }),
      prisma.courierLedger.findMany({
        where: { courierID: session.user.courierID },
        include: {
          transaction: {
            include: {
              order: {
                include: {
                  parcel: true,
                  pickupHub: true,
                  dropHub: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 })
    }

    const totalEarned = ledger
      .filter((e) => e.entryType === 'CREDIT')
      .reduce((sum, e) => sum + Number(e.amount), 0)

    const totalDebited = ledger
      .filter((e) => e.entryType === 'DEBIT')
      .reduce((sum, e) => sum + Number(e.amount), 0)

    return NextResponse.json({
      courier,
      ledger,
      summary: {
        walletBalance: Number(courier.walletBalance),
        totalEarned,
        totalDebited,
        entryCount: ledger.length,
      },
    })
  } catch (error) {
    console.error('Earnings GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch earnings' }, { status: 500 })
  }
}
