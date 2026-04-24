import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const hubs = await prisma.urbanHub.findMany({
      include: { zone: true },
      orderBy: { hubName: 'asc' },
    })
    return NextResponse.json(hubs)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch hubs' }, { status: 500 })
  }
}
