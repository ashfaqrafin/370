import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const zones = await prisma.zone.findMany({
      include: { hubs: true, multipliers: { where: { isActive: true } } },
      orderBy: { zoneName: 'asc' },
    })
    return NextResponse.json(zones)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch zones' }, { status: 500 })
  }
}
