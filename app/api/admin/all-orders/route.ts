import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.activeRole !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.deliveryOrder.findMany({
      include: {
        parcel: true,
        sender: { include: { user: true } },
        courier: { include: { user: true } },
        pickupHub: { include: { zone: true } },
        dropHub: { include: { zone: true } },
        milestones: { orderBy: { changedAt: "asc" } },
        transaction: true,
        ratings: true,
      },
      orderBy: { placedAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Admin all-orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}
