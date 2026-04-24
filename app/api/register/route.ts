import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const { email, password, phone, role } = await req.json()

    if (!email || !password || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        email,
        phone,
        passwordHash,
        activeRole: role,
        sender: role === 'SENDER' ? { create: {} } : undefined,
        courier: role === 'COURIER' ? {
          create: {
            vehicleType: 'Bicycle',
            certificationLevel: 'STANDARD',
          }
        } : undefined,
      },
      include: { sender: true, courier: true }
    })

    return NextResponse.json({ message: 'Registration successful', userId: user.userID }, { status: 201 })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
