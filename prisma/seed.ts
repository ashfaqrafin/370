import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not defined in the environment");
}

const pool = new Pool({ connectionString: databaseUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear existing data in dependency order
  await prisma.courierLedger.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.trackingMilestone.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.deliveryOrder.deleteMany();
  await prisma.parcel.deleteMany();
  await prisma.freelanceCourier.deleteMany();
  await prisma.sender.deleteMany();
  await prisma.user.deleteMany();
  await prisma.incentiveMultiplier.deleteMany();
  await prisma.urbanHub.deleteMany();
  await prisma.zone.deleteMany();

  const hashedPassword = await bcrypt.hash("Password123!", 12);

  // ─── Zones ───────────────────────────────────────────────────────────────────

  const zone1 = await prisma.zone.create({
    data: {
      zoneName: "Dhaka Central",
      zoneType: "URBAN",
      cityName: "Dhaka",
      isInterCity: false,
    },
  });

  const zone2 = await prisma.zone.create({
    data: {
      zoneName: "Dhaka North",
      zoneType: "SUBURBAN",
      cityName: "Dhaka",
      isInterCity: false,
    },
  });

  const zone3 = await prisma.zone.create({
    data: {
      zoneName: "Dhaka-Chittagong Corridor",
      zoneType: "INTER_CITY",
      cityName: "Dhaka",
      isInterCity: true,
    },
  });

  // ─── Urban Hubs ──────────────────────────────────────────────────────────────

  const hub1 = await prisma.urbanHub.create({
    data: {
      hubName: "Motijheel Central Hub",
      address: "Motijheel, Dhaka 1000",
      latitude: 23.7277,
      longitude: 90.4178,
      zoneID: zone1.zoneID,
      capacity: 500,
      currentLoad: 120,
    },
  });

  const hub2 = await prisma.urbanHub.create({
    data: {
      hubName: "Mirpur Sort Center",
      address: "Mirpur-10, Dhaka 1216",
      latitude: 23.8041,
      longitude: 90.3659,
      zoneID: zone2.zoneID,
      capacity: 350,
      currentLoad: 85,
    },
  });

  const hub3 = await prisma.urbanHub.create({
    data: {
      hubName: "Gulshan Express Hub",
      address: "Gulshan-2, Dhaka 1212",
      latitude: 23.7925,
      longitude: 90.4078,
      zoneID: zone1.zoneID,
      capacity: 400,
      currentLoad: 200,
    },
  });

  const hub4 = await prisma.urbanHub.create({
    data: {
      hubName: "Inter-City Gateway",
      address: "Jatrabari, Dhaka 1204",
      latitude: 23.7032,
      longitude: 90.4371,
      zoneID: zone3.zoneID,
      capacity: 1000,
      currentLoad: 310,
    },
  });

  // ─── Incentive Multipliers ───────────────────────────────────────────────────

  await prisma.incentiveMultiplier.create({
    data: {
      zoneID: zone1.zoneID,
      multiplierType: "PEAK_HOUR",
      factor: 1.5,
      startTime: new Date("2024-01-01T08:00:00Z"),
      endTime: new Date("2024-12-31T10:00:00Z"),
      isActive: true,
    },
  });

  await prisma.incentiveMultiplier.create({
    data: {
      zoneID: zone2.zoneID,
      multiplierType: "WEATHER",
      factor: 1.8,
      startTime: new Date("2024-01-01T00:00:00Z"),
      endTime: new Date("2024-12-31T23:59:00Z"),
      isActive: true,
    },
  });

  await prisma.incentiveMultiplier.create({
    data: {
      zoneID: zone3.zoneID,
      multiplierType: "SPECIAL_EVENT",
      factor: 2.0,
      startTime: new Date("2024-06-01T00:00:00Z"),
      endTime: new Date("2027-06-30T23:59:00Z"),
      isActive: false,
    },
  });

  // ─── Admin User ──────────────────────────────────────────────────────────────

  await prisma.user.create({
    data: {
      email: "admin@urbanlogistics.com",
      phone: "+8801700000001",
      passwordHash: hashedPassword,
      activeRole: "ADMIN",
    },
  });

  // ─── Sender User ─────────────────────────────────────────────────────────────

  const senderUser = await prisma.user.create({
    data: {
      email: "sender@demo.com",
      phone: "+8801700000002",
      passwordHash: hashedPassword,
      activeRole: "SENDER",
    },
  });

  const sender = await prisma.sender.create({
    data: {
      userID: senderUser.userID,
      defaultPickupAddr: "45 Dhanmondi Lake Rd, Dhaka",
      billingInfo: "Visa **** 4242",
      preferredZoneID: zone1.zoneID,
    },
  });

  // ─── Courier User ────────────────────────────────────────────────────────────

  const courierUser = await prisma.user.create({
    data: {
      email: "courier@demo.com",
      phone: "+8801700000003",
      passwordHash: hashedPassword,
      activeRole: "COURIER",
    },
  });

  const courier = await prisma.freelanceCourier.create({
    data: {
      userID: courierUser.userID,
      vehicleType: "Motorcycle",
      certificationLevel: "CERTIFIED",
      trustIndex: 4.8,
      walletBalance: 2450.0,
      isAvailable: true,
      currentZoneID: zone1.zoneID,
    },
  });

  // ─── Parcel & Order 1 — OUT_FOR_DELIVERY ─────────────────────────────────────

  const parcel1 = await prisma.parcel.create({
    data: {
      weightKG: 2.5,
      dimensionsCM: "30x20x15",
      itemType: "Electronics",
      isFragile: true,
      isPerishable: false,
      requiresCertified: false,
    },
  });

  const order1 = await prisma.deliveryOrder.create({
    data: {
      senderID: sender.senderID,
      courierID: courier.courierID,
      parcelID: parcel1.parcelID,
      pickupHubID: hub1.hubID,
      dropHubID: hub3.hubID,
      urgencyFactor: 1.5,
      quotedFee: 350.0,
      paymentStatus: "HELD",
      orderStatus: "OUT_FOR_DELIVERY",
    },
  });

  await prisma.trackingMilestone.createMany({
    data: [
      {
        orderID: order1.orderID,
        status: "PENDING",
        changedAt: new Date(Date.now() - 3600000 * 5),
        notes: "Order placed",
      },
      {
        orderID: order1.orderID,
        status: "ASSIGNED",
        changedAt: new Date(Date.now() - 3600000 * 4),
        notes: "Courier assigned",
      },
      {
        orderID: order1.orderID,
        status: "HUB_SORTING",
        changedAt: new Date(Date.now() - 3600000 * 2),
        notes: "At Motijheel Hub",
        locationLat: 23.7277,
        locationLng: 90.4178,
      },
      {
        orderID: order1.orderID,
        status: "OUT_FOR_DELIVERY",
        changedAt: new Date(Date.now() - 3600000 * 1),
        notes: "Out for delivery",
        locationLat: 23.76,
        locationLng: 90.4,
      },
    ],
  });

  const txn1 = await prisma.transaction.create({
    data: {
      orderID: order1.orderID,
      amount: 350.0,
      status: "HELD",
      platformFee: 52.5,
      courierPayout: 297.5,
    },
  });

  // ─── Parcel & Order 2 — PENDING (no courier yet) ─────────────────────────────

  const parcel2 = await prisma.parcel.create({
    data: {
      weightKG: 5.0,
      dimensionsCM: "40x30x20",
      itemType: "Clothing",
      isFragile: false,
      isPerishable: false,
      requiresCertified: false,
    },
  });

  const order2 = await prisma.deliveryOrder.create({
    data: {
      senderID: sender.senderID,
      parcelID: parcel2.parcelID,
      pickupHubID: hub2.hubID,
      dropHubID: hub4.hubID,
      urgencyFactor: 1.0,
      quotedFee: 220.0,
      paymentStatus: "PENDING",
      orderStatus: "PENDING",
    },
  });

  await prisma.trackingMilestone.create({
    data: {
      orderID: order2.orderID,
      status: "PENDING",
      notes: "Order placed, awaiting courier",
    },
  });

  // ─── Parcel & Order 3 — DELIVERED (with ledger entry) ────────────────────────

  const parcel3 = await prisma.parcel.create({
    data: {
      weightKG: 1.2,
      dimensionsCM: "20x15x10",
      itemType: "Books",
      isFragile: false,
      isPerishable: false,
      requiresCertified: false,
    },
  });

  const order3 = await prisma.deliveryOrder.create({
    data: {
      senderID: sender.senderID,
      courierID: courier.courierID,
      parcelID: parcel3.parcelID,
      pickupHubID: hub1.hubID,
      dropHubID: hub2.hubID,
      urgencyFactor: 1.0,
      quotedFee: 180.0,
      paymentStatus: "RELEASED",
      orderStatus: "DELIVERED",
    },
  });

  await prisma.trackingMilestone.createMany({
    data: [
      {
        orderID: order3.orderID,
        status: "PENDING",
        changedAt: new Date(Date.now() - 3600000 * 48),
        notes: "Order placed",
      },
      {
        orderID: order3.orderID,
        status: "ASSIGNED",
        changedAt: new Date(Date.now() - 3600000 * 47),
        notes: "Courier assigned",
      },
      {
        orderID: order3.orderID,
        status: "HUB_SORTING",
        changedAt: new Date(Date.now() - 3600000 * 46),
        notes: "Parcel sorted at hub",
        locationLat: 23.7277,
        locationLng: 90.4178,
      },
      {
        orderID: order3.orderID,
        status: "OUT_FOR_DELIVERY",
        changedAt: new Date(Date.now() - 3600000 * 45),
        notes: "Out for delivery",
        locationLat: 23.79,
        locationLng: 90.38,
      },
      {
        orderID: order3.orderID,
        status: "DELIVERED",
        changedAt: new Date(Date.now() - 3600000 * 44),
        notes: "Delivered successfully",
        locationLat: 23.8041,
        locationLng: 90.3659,
      },
    ],
  });

  const txn3 = await prisma.transaction.create({
    data: {
      orderID: order3.orderID,
      amount: 180.0,
      status: "RELEASED",
      heldAt: new Date(Date.now() - 3600000 * 48),
      releasedAt: new Date(Date.now() - 3600000 * 44),
      platformFee: 27.0,
      courierPayout: 153.0,
    },
  });

  await prisma.courierLedger.create({
    data: {
      courierID: courier.courierID,
      transactionID: txn3.transactionID,
      amount: 153.0,
      entryType: "CREDIT",
    },
  });

  // ─── Ratings for the delivered order ─────────────────────────────────────────

  await prisma.rating.create({
    data: {
      orderID: order3.orderID,
      raterUserID: senderUser.userID,
      raterRole: "SENDER",
      score: 5,
      weightedContrib: 5 * 0.6,
      comment: "Very fast and professional delivery!",
    },
  });

  // ─── Summary ─────────────────────────────────────────────────────────────────

  console.log("\n✅ Seed completed successfully!\n");
  console.log("Demo accounts (password: Password123!)");
  console.log("─────────────────────────────────────────");
  console.log("  Admin:   admin@urbanlogistics.com");
  console.log("  Sender:  sender@demo.com");
  console.log("  Courier: courier@demo.com");
  console.log("\nSeeded data:");
  console.log(
    `  Zones:        3  (${zone1.zoneName}, ${zone2.zoneName}, ${zone3.zoneName})`,
  );
  console.log(
    `  Hubs:         4  (${hub1.hubName}, ${hub2.hubName}, ${hub3.hubName}, ${hub4.hubName})`,
  );
  console.log("  Users:        3  (1 admin, 1 sender, 1 courier)");
  console.log("  Multipliers:  3");
  console.log(
    "  Orders:       3  (1 out-for-delivery, 1 pending, 1 delivered)",
  );
  console.log("  Transactions: 2  (1 held, 1 released)");
  console.log("  Ledger:       1  credit entry");
  console.log("  Ratings:      1\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
