# Prisma queries and equivalent SQL (categorized)

This is a complete inventory of Prisma calls in this repo, grouped by file and labeled by query type (join, nested write, aggregation, etc). SQL is shown in PostgreSQL style. Prisma can generate multiple SQL statements for a single `include`; the SQL below is a join-style equivalent unless noted.

## Legend for query types

- SELECT: simple read with WHERE or LIMIT
- JOIN / INCLUDE: read with related tables (includes)
- RELATION FILTER: read that filters using a related table
- NESTED WRITE: create/update that writes related records
- AGGREGATE: count or sum
- GROUP BY: grouped aggregation
- BULK: createMany or deleteMany
- TRANSACTION: multiple statements wrapped in a single DB transaction
- UPDATE: update statement
- DELETE: delete statement
- INSERT: insert statement

## Auth

Source: [lib/auth.ts](lib/auth.ts)

- Prisma: `prisma.user.findUnique({ where: { email }, include: { sender: true, courier: true } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style):
    ```sql
    SELECT u.*, s.*, c.*
    FROM "users" u
    LEFT JOIN "senders" s ON s."userID" = u."userID"
    LEFT JOIN "freelance_couriers" c ON c."userID" = u."userID"
    WHERE u."email" = $1
    LIMIT 1;
    ```

## Register

Source: [app/api/register/route.ts](app/api/register/route.ts)

- Prisma: `prisma.user.findUnique({ where: { email } })`
  - Type: SELECT
  - SQL:
    ```sql
    SELECT * FROM "users" WHERE "email" = $1 LIMIT 1;
    ```

- Prisma: `prisma.user.create({ data: { ... , sender: { create: {} } } })` (sender role)
  - Type: INSERT + NESTED WRITE
  - SQL (equivalent sequence):
    ```sql
    INSERT INTO "users" ("userID", "email", "phone", "passwordHash", "activeRole")
    VALUES ($1, $2, $3, $4, 'SENDER');

    INSERT INTO "senders" ("senderID", "userID")
    VALUES ($5, $1);
    ```

- Prisma: `prisma.user.create({ data: { ... , courier: { create: { ... } } } })` (courier role)
  - Type: INSERT + NESTED WRITE
  - SQL (equivalent sequence):
    ```sql
    INSERT INTO "users" ("userID", "email", "phone", "passwordHash", "activeRole")
    VALUES ($1, $2, $3, $4, 'COURIER');

    INSERT INTO "freelance_couriers" ("courierID", "userID", "vehicleType", "certificationLevel")
    VALUES ($5, $1, $6, 'STANDARD');
    ```

## Profile

Source: [app/api/profile/route.ts](app/api/profile/route.ts)

- Prisma: `prisma.user.findUnique({ include: { sender: { include: { preferredZone: true } }, courier: { include: { currentZone: true } } } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style):
    ```sql
    SELECT u.*, s.*, sz.*, c.*, cz.*
    FROM "users" u
    LEFT JOIN "senders" s ON s."userID" = u."userID"
    LEFT JOIN "zones" sz ON sz."zoneID" = s."preferredZoneID"
    LEFT JOIN "freelance_couriers" c ON c."userID" = u."userID"
    LEFT JOIN "zones" cz ON cz."zoneID" = c."currentZoneID"
    WHERE u."userID" = $1
    LIMIT 1;
    ```

- Prisma: `prisma.user.update({ where: { userID }, data: { phone } })`
  - Type: UPDATE
  - SQL:
    ```sql
    UPDATE "users" SET "phone" = $1 WHERE "userID" = $2;
    ```

- Prisma: `prisma.sender.update({ where: { senderID }, data: { defaultPickupAddr } })`
  - Type: UPDATE
  - SQL:
    ```sql
    UPDATE "senders" SET "defaultPickupAddr" = $1 WHERE "senderID" = $2;
    ```

- Prisma: `prisma.freelanceCourier.update({ where: { courierID }, data: { vehicleType, isAvailable } })`
  - Type: UPDATE
  - SQL:
    ```sql
    UPDATE "freelance_couriers"
    SET "vehicleType" = $1, "isAvailable" = $2
    WHERE "courierID" = $3;
    ```

## Orders (list and create)

Source: [app/api/orders/route.ts](app/api/orders/route.ts)

- Prisma: `prisma.deliveryOrder.findMany({ where, include: { parcel, sender: { include: { user } }, courier: { include: { user } }, pickupHub, dropHub, milestones, transaction, ratings } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style, simplified):
    ```sql
    SELECT o.*, p.*, s.*, su.*, c.*, cu.*, ph.*, dh.*, t.*, r.*
    FROM "delivery_orders" o
    LEFT JOIN "parcels" p ON p."parcelID" = o."parcelID"
    LEFT JOIN "senders" s ON s."senderID" = o."senderID"
    LEFT JOIN "users" su ON su."userID" = s."userID"
    LEFT JOIN "freelance_couriers" c ON c."courierID" = o."courierID"
    LEFT JOIN "users" cu ON cu."userID" = c."userID"
    LEFT JOIN "urban_hubs" ph ON ph."hubID" = o."pickupHubID"
    LEFT JOIN "urban_hubs" dh ON dh."hubID" = o."dropHubID"
    LEFT JOIN "transactions" t ON t."orderID" = o."orderID"
    LEFT JOIN "ratings" r ON r."orderID" = o."orderID"
    WHERE (dynamic filters...)
    ORDER BY o."placedAt" DESC;
    ```

- Prisma: `prisma.urbanHub.findUnique({ where: { hubID }, include: { zone: true } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL:
    ```sql
    SELECT h.*, z.*
    FROM "urban_hubs" h
    LEFT JOIN "zones" z ON z."zoneID" = h."zoneID"
    WHERE h."hubID" = $1
    LIMIT 1;
    ```

- Prisma: `prisma.urbanHub.findUnique({ where: { hubID } })`
  - Type: SELECT
  - SQL:
    ```sql
    SELECT * FROM "urban_hubs" WHERE "hubID" = $1 LIMIT 1;
    ```

- Prisma: `prisma.incentiveMultiplier.findFirst({ where: { zoneID, isActive, startTime, endTime } })`
  - Type: SELECT
  - SQL:
    ```sql
    SELECT *
    FROM "incentive_multipliers"
    WHERE "zoneID" = $1
      AND "isActive" = true
      AND "startTime" <= $2
      AND "endTime" >= $2
    LIMIT 1;
    ```

- Prisma: `prisma.$transaction(async (tx) => { ... })`
  - Type: TRANSACTION (multiple INSERT + UPDATE)
  - SQL (equivalent sequence inside a transaction):
    ```sql
    BEGIN;

    INSERT INTO "parcels" ("parcelID", "weightKG", "dimensionsCM", "itemType", "isFragile", "isPerishable", "requiresCertified")
    VALUES ($1, $2, $3, $4, $5, $6, $7);

    INSERT INTO "delivery_orders" ("orderID", "senderID", "parcelID", "pickupHubID", "dropHubID", "urgencyFactor", "quotedFee", "paymentStatus", "orderStatus")
    VALUES ($8, $9, $1, $10, $11, $12, $13, 'PENDING', 'PENDING');

    INSERT INTO "tracking_milestones" ("milestoneID", "orderID", "status", "notes")
    VALUES ($14, $8, 'PENDING', 'Order placed successfully');

    INSERT INTO "transactions" ("transactionID", "orderID", "amount", "status", "platformFee", "courierPayout")
    VALUES ($15, $8, $13, 'HELD', $16, $17);

    UPDATE "delivery_orders" SET "paymentStatus" = 'HELD' WHERE "orderID" = $8;

    COMMIT;
    ```

## Order detail

Source: [app/api/orders/[id]/route.ts](app/api/orders/[id]/route.ts)

- Prisma: `prisma.deliveryOrder.findUnique({ include: { parcel, sender: { include: { user } }, courier: { include: { user } }, pickupHub: { include: { zone } }, dropHub: { include: { zone } }, milestones, transaction, ratings: { include: { rater } } } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style, simplified):
    ```sql
    SELECT o.*, p.*, s.*, su.*, c.*, cu.*, ph.*, pz.*, dh.*, dz.*, t.*, r.*, ru.*
    FROM "delivery_orders" o
    LEFT JOIN "parcels" p ON p."parcelID" = o."parcelID"
    LEFT JOIN "senders" s ON s."senderID" = o."senderID"
    LEFT JOIN "users" su ON su."userID" = s."userID"
    LEFT JOIN "freelance_couriers" c ON c."courierID" = o."courierID"
    LEFT JOIN "users" cu ON cu."userID" = c."userID"
    LEFT JOIN "urban_hubs" ph ON ph."hubID" = o."pickupHubID"
    LEFT JOIN "zones" pz ON pz."zoneID" = ph."zoneID"
    LEFT JOIN "urban_hubs" dh ON dh."hubID" = o."dropHubID"
    LEFT JOIN "zones" dz ON dz."zoneID" = dh."zoneID"
    LEFT JOIN "transactions" t ON t."orderID" = o."orderID"
    LEFT JOIN "ratings" r ON r."orderID" = o."orderID"
    LEFT JOIN "users" ru ON ru."userID" = r."raterUserID"
    WHERE o."orderID" = $1
    LIMIT 1;
    ```

## Order accept

Source: [app/api/orders/[id]/accept/route.ts](app/api/orders/[id]/accept/route.ts)

- Prisma: `prisma.deliveryOrder.findUnique({ include: { parcel, pickupHub: { include: { zone } } } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL:
    ```sql
    SELECT o.*, p.*, ph.*, z.*
    FROM "delivery_orders" o
    LEFT JOIN "parcels" p ON p."parcelID" = o."parcelID"
    LEFT JOIN "urban_hubs" ph ON ph."hubID" = o."pickupHubID"
    LEFT JOIN "zones" z ON z."zoneID" = ph."zoneID"
    WHERE o."orderID" = $1
    LIMIT 1;
    ```

- Prisma: `prisma.freelanceCourier.findUnique({ where: { courierID } })`
  - Type: SELECT
  - SQL:
    ```sql
    SELECT * FROM "freelance_couriers" WHERE "courierID" = $1 LIMIT 1;
    ```

- Prisma: `prisma.$transaction(async (tx) => { deliveryOrder.update, trackingMilestone.create })`
  - Type: TRANSACTION (UPDATE + INSERT)
  - SQL:
    ```sql
    BEGIN;

    UPDATE "delivery_orders"
    SET "courierID" = $1, "orderStatus" = 'ASSIGNED'
    WHERE "orderID" = $2;

    INSERT INTO "tracking_milestones" ("milestoneID", "orderID", "status", "notes")
    VALUES ($3, $2, 'ASSIGNED', 'Courier accepted the delivery');

    COMMIT;
    ```

## Order status update

Source: [app/api/orders/[id]/status/route.ts](app/api/orders/[id]/status/route.ts)

- Prisma: `prisma.deliveryOrder.findUnique({ where: { orderID } })`
  - Type: SELECT
  - SQL:
    ```sql
    SELECT * FROM "delivery_orders" WHERE "orderID" = $1 LIMIT 1;
    ```

- Prisma: `prisma.$transaction(async (tx) => { ... })`
  - Type: TRANSACTION (UPDATE + INSERT + SELECT)
  - SQL (simplified):
    ```sql
    BEGIN;

    UPDATE "delivery_orders" SET "orderStatus" = $1 WHERE "orderID" = $2;

    INSERT INTO "tracking_milestones" ("milestoneID", "orderID", "status", "notes", "locationLat", "locationLng")
    VALUES ($3, $2, $1, $4, $5, $6);

    SELECT * FROM "transactions" WHERE "orderID" = $2 LIMIT 1;

    UPDATE "transactions" SET "status" = 'RELEASED', "releasedAt" = $7 WHERE "transactionID" = $8;

    UPDATE "delivery_orders" SET "paymentStatus" = 'RELEASED' WHERE "orderID" = $2;

    INSERT INTO "courier_ledger" ("ledgerID", "courierID", "transactionID", "amount", "entryType")
    VALUES ($9, $10, $8, $11, 'CREDIT');

    UPDATE "freelance_couriers"
    SET "walletBalance" = "walletBalance" + $11
    WHERE "courierID" = $10;

    COMMIT;
    ```

## Public tracking

Source: [app/api/track/[id]/route.ts](app/api/track/[id]/route.ts)

- Prisma: `prisma.deliveryOrder.findUnique({ include: { parcel, pickupHub, dropHub, milestones, courier: { select: { vehicleType, trustIndex, user: { select: { phone } } } } } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style, simplified):
    ```sql
    SELECT o.*, p.*, ph.*, dh.*, c."vehicleType", c."trustIndex", u."phone"
    FROM "delivery_orders" o
    LEFT JOIN "parcels" p ON p."parcelID" = o."parcelID"
    LEFT JOIN "urban_hubs" ph ON ph."hubID" = o."pickupHubID"
    LEFT JOIN "urban_hubs" dh ON dh."hubID" = o."dropHubID"
    LEFT JOIN "freelance_couriers" c ON c."courierID" = o."courierID"
    LEFT JOIN "users" u ON u."userID" = c."userID"
    WHERE o."orderID" = $1
    LIMIT 1;
    ```

## Courier available

Source: [app/api/courier/available/route.ts](app/api/courier/available/route.ts)

- Prisma: `prisma.freelanceCourier.findUnique({ where: { courierID } })`
  - Type: SELECT
  - SQL:
    ```sql
    SELECT * FROM "freelance_couriers" WHERE "courierID" = $1 LIMIT 1;
    ```

- Prisma: `prisma.deliveryOrder.findMany({ where: { orderStatus: 'PENDING', courierID: null, parcel: { requiresCertified: false } }, include: { parcel, sender: { include: { user } }, pickupHub: { include: { zone } }, dropHub } })`
  - Type: SELECT + JOIN / INCLUDE + RELATION FILTER
  - SQL (join-style):
    ```sql
    SELECT o.*, p.*, s.*, su.*, ph.*, z.*, dh.*
    FROM "delivery_orders" o
    LEFT JOIN "parcels" p ON p."parcelID" = o."parcelID"
    LEFT JOIN "senders" s ON s."senderID" = o."senderID"
    LEFT JOIN "users" su ON su."userID" = s."userID"
    LEFT JOIN "urban_hubs" ph ON ph."hubID" = o."pickupHubID"
    LEFT JOIN "zones" z ON z."zoneID" = ph."zoneID"
    LEFT JOIN "urban_hubs" dh ON dh."hubID" = o."dropHubID"
    WHERE o."orderStatus" = 'PENDING'
      AND o."courierID" IS NULL
      AND p."requiresCertified" = false
    ORDER BY o."placedAt" DESC;
    ```

## Courier earnings

Source: [app/api/courier/earnings/route.ts](app/api/courier/earnings/route.ts)

- Prisma: `prisma.freelanceCourier.findUnique({ include: { currentZone: true } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL:
    ```sql
    SELECT c.*, z.*
    FROM "freelance_couriers" c
    LEFT JOIN "zones" z ON z."zoneID" = c."currentZoneID"
    WHERE c."courierID" = $1
    LIMIT 1;
    ```

- Prisma: `prisma.courierLedger.findMany({ include: { transaction: { include: { order: { include: { parcel, pickupHub, dropHub } } } } } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style, simplified):
    ```sql
    SELECT cl.*, t.*, o.*, p.*, ph.*, dh.*
    FROM "courier_ledger" cl
    LEFT JOIN "transactions" t ON t."transactionID" = cl."transactionID"
    LEFT JOIN "delivery_orders" o ON o."orderID" = t."orderID"
    LEFT JOIN "parcels" p ON p."parcelID" = o."parcelID"
    LEFT JOIN "urban_hubs" ph ON ph."hubID" = o."pickupHubID"
    LEFT JOIN "urban_hubs" dh ON dh."hubID" = o."dropHubID"
    WHERE cl."courierID" = $1
    ORDER BY cl."createdAt" DESC;
    ```

## Admin analytics

Source: [app/api/admin/analytics/route.ts](app/api/admin/analytics/route.ts)

- Prisma: `prisma.deliveryOrder.count()`
  - Type: AGGREGATE
  - SQL:
    ```sql
    SELECT COUNT(*) FROM "delivery_orders";
    ```

- Prisma: `prisma.deliveryOrder.count({ where: { orderStatus: 'DELIVERED' } })`
  - Type: AGGREGATE
  - SQL:
    ```sql
    SELECT COUNT(*) FROM "delivery_orders" WHERE "orderStatus" = 'DELIVERED';
    ```

- Prisma: `prisma.transaction.aggregate({ _sum: { amount: true } })`
  - Type: AGGREGATE
  - SQL:
    ```sql
    SELECT COALESCE(SUM("amount"), 0) AS "sum"
    FROM "transactions";
    ```

- Prisma: `prisma.freelanceCourier.count()`
  - Type: AGGREGATE
  - SQL:
    ```sql
    SELECT COUNT(*) FROM "freelance_couriers";
    ```

- Prisma: `prisma.sender.count()`
  - Type: AGGREGATE
  - SQL:
    ```sql
    SELECT COUNT(*) FROM "senders";
    ```

- Prisma: `prisma.deliveryOrder.findMany({ take: 10, orderBy: { placedAt: 'desc' }, include: { sender, courier, parcel, pickupHub, dropHub } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style):
    ```sql
    SELECT o.*, s.*, su.*, c.*, cu.*, p.*, ph.*, dh.*
    FROM "delivery_orders" o
    LEFT JOIN "senders" s ON s."senderID" = o."senderID"
    LEFT JOIN "users" su ON su."userID" = s."userID"
    LEFT JOIN "freelance_couriers" c ON c."courierID" = o."courierID"
    LEFT JOIN "users" cu ON cu."userID" = c."userID"
    LEFT JOIN "parcels" p ON p."parcelID" = o."parcelID"
    LEFT JOIN "urban_hubs" ph ON ph."hubID" = o."pickupHubID"
    LEFT JOIN "urban_hubs" dh ON dh."hubID" = o."dropHubID"
    ORDER BY o."placedAt" DESC
    LIMIT 10;
    ```

- Prisma: `prisma.deliveryOrder.groupBy({ by: ['orderStatus'], _count: { orderID: true } })`
  - Type: GROUP BY
  - SQL:
    ```sql
    SELECT "orderStatus", COUNT("orderID") AS "count"
    FROM "delivery_orders"
    GROUP BY "orderStatus";
    ```

- Prisma: `prisma.urbanHub.findMany({ include: { zone: true, pickupOrders: true, dropOrders: true } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style, simplified):
    ```sql
    SELECT h.*, z.*, po.*, do.*
    FROM "urban_hubs" h
    LEFT JOIN "zones" z ON z."zoneID" = h."zoneID"
    LEFT JOIN "delivery_orders" po ON po."pickupHubID" = h."hubID"
    LEFT JOIN "delivery_orders" do ON do."dropHubID" = h."hubID";
    ```

- Prisma: `prisma.zone.findMany({ include: { hubs: true, _count: { select: { hubs: true } }, multipliers: { where: { isActive: true } } } })`
  - Type: SELECT + JOIN / INCLUDE + AGGREGATE
  - SQL (join-style, simplified):
    ```sql
    SELECT z.*, h.*, m.*, COUNT(h."hubID") AS "hubCount"
    FROM "zones" z
    LEFT JOIN "urban_hubs" h ON h."zoneID" = z."zoneID"
    LEFT JOIN "incentive_multipliers" m ON m."zoneID" = z."zoneID" AND m."isActive" = true
    GROUP BY z."zoneID", h."hubID", m."multiplierID";
    ```

## Admin all orders

Source: [app/api/admin/all-orders/route.ts](app/api/admin/all-orders/route.ts)

- Prisma: `prisma.deliveryOrder.findMany({ include: { parcel, sender: { include: { user } }, courier: { include: { user } }, pickupHub: { include: { zone } }, dropHub: { include: { zone } }, milestones, transaction, ratings } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL (join-style):
    ```sql
    SELECT o.*, p.*, s.*, su.*, c.*, cu.*, ph.*, pz.*, dh.*, dz.*, t.*, r.*
    FROM "delivery_orders" o
    LEFT JOIN "parcels" p ON p."parcelID" = o."parcelID"
    LEFT JOIN "senders" s ON s."senderID" = o."senderID"
    LEFT JOIN "users" su ON su."userID" = s."userID"
    LEFT JOIN "freelance_couriers" c ON c."courierID" = o."courierID"
    LEFT JOIN "users" cu ON cu."userID" = c."userID"
    LEFT JOIN "urban_hubs" ph ON ph."hubID" = o."pickupHubID"
    LEFT JOIN "zones" pz ON pz."zoneID" = ph."zoneID"
    LEFT JOIN "urban_hubs" dh ON dh."hubID" = o."dropHubID"
    LEFT JOIN "zones" dz ON dz."zoneID" = dh."zoneID"
    LEFT JOIN "transactions" t ON t."orderID" = o."orderID"
    LEFT JOIN "ratings" r ON r."orderID" = o."orderID"
    ORDER BY o."placedAt" DESC;
    ```

## Hubs and zones

Source: [app/api/hubs/route.ts](app/api/hubs/route.ts)

- Prisma: `prisma.urbanHub.findMany({ include: { zone: true }, orderBy: { hubName: 'asc' } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL:
    ```sql
    SELECT h.*, z.*
    FROM "urban_hubs" h
    LEFT JOIN "zones" z ON z."zoneID" = h."zoneID"
    ORDER BY h."hubName" ASC;
    ```

Source: [app/api/zones/route.ts](app/api/zones/route.ts)

- Prisma: `prisma.zone.findMany({ include: { hubs: true, multipliers: { where: { isActive: true } } }, orderBy: { zoneName: 'asc' } })`
  - Type: SELECT + JOIN / INCLUDE
  - SQL:
    ```sql
    SELECT z.*, h.*, m.*
    FROM "zones" z
    LEFT JOIN "urban_hubs" h ON h."zoneID" = z."zoneID"
    LEFT JOIN "incentive_multipliers" m ON m."zoneID" = z."zoneID" AND m."isActive" = true
    ORDER BY z."zoneName" ASC;
    ```

## Ratings

Source: [app/api/ratings/route.ts](app/api/ratings/route.ts)

- Prisma: `prisma.rating.findFirst({ where: { orderID, raterUserID } })`
  - Type: SELECT
  - SQL:
    ```sql
    SELECT * FROM "ratings" WHERE "orderID" = $1 AND "raterUserID" = $2 LIMIT 1;
    ```

- Prisma: `prisma.rating.create({ data: { ... } })`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "ratings" ("ratingID", "orderID", "raterUserID", "raterRole", "score", "weightedContrib", "comment")
    VALUES ($1, $2, $3, $4, $5, $6, $7);
    ```

- Prisma: `prisma.deliveryOrder.findUnique({ where: { orderID }, select: { courierID: true } })`
  - Type: SELECT
  - SQL:
    ```sql
    SELECT "courierID" FROM "delivery_orders" WHERE "orderID" = $1 LIMIT 1;
    ```

- Prisma: `prisma.rating.findMany({ where: { order: { courierID } } })`
  - Type: SELECT + RELATION FILTER
  - SQL:
    ```sql
    SELECT r.*
    FROM "ratings" r
    JOIN "delivery_orders" o ON o."orderID" = r."orderID"
    WHERE o."courierID" = $1;
    ```

- Prisma: `prisma.freelanceCourier.update({ where: { courierID }, data: { trustIndex } })`
  - Type: UPDATE
  - SQL:
    ```sql
    UPDATE "freelance_couriers" SET "trustIndex" = $1 WHERE "courierID" = $2;
    ```

## Seed data

Source: [prisma/seed.ts](prisma/seed.ts)

### Bulk deletes (deleteMany)

- Prisma: `prisma.courierLedger.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "courier_ledger";
    ```

- Prisma: `prisma.rating.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "ratings";
    ```

- Prisma: `prisma.trackingMilestone.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "tracking_milestones";
    ```

- Prisma: `prisma.transaction.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "transactions";
    ```

- Prisma: `prisma.deliveryOrder.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "delivery_orders";
    ```

- Prisma: `prisma.parcel.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "parcels";
    ```

- Prisma: `prisma.freelanceCourier.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "freelance_couriers";
    ```

- Prisma: `prisma.sender.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "senders";
    ```

- Prisma: `prisma.user.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "users";
    ```

- Prisma: `prisma.incentiveMultiplier.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "incentive_multipliers";
    ```

- Prisma: `prisma.urbanHub.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "urban_hubs";
    ```

- Prisma: `prisma.zone.deleteMany()`
  - Type: BULK DELETE
  - SQL:
    ```sql
    DELETE FROM "zones";
    ```

### Inserts (create / createMany)

- Prisma: `prisma.zone.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "zones" ("zoneID", "zoneName", "zoneType", "cityName", "isInterCity")
    VALUES ($1, $2, $3, $4, $5);
    ```

- Prisma: `prisma.urbanHub.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "urban_hubs" ("hubID", "hubName", "address", "latitude", "longitude", "zoneID", "capacity", "currentLoad")
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
    ```

- Prisma: `prisma.incentiveMultiplier.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "incentive_multipliers" ("multiplierID", "zoneID", "multiplierType", "factor", "startTime", "endTime", "isActive")
    VALUES ($1, $2, $3, $4, $5, $6, $7);
    ```

- Prisma: `prisma.user.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "users" ("userID", "email", "phone", "passwordHash", "activeRole")
    VALUES ($1, $2, $3, $4, $5);
    ```

- Prisma: `prisma.sender.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "senders" ("senderID", "userID", "defaultPickupAddr", "billingInfo", "preferredZoneID")
    VALUES ($1, $2, $3, $4, $5);
    ```

- Prisma: `prisma.freelanceCourier.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "freelance_couriers" ("courierID", "userID", "vehicleType", "certificationLevel", "trustIndex", "walletBalance", "isAvailable", "currentZoneID")
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
    ```

- Prisma: `prisma.parcel.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "parcels" ("parcelID", "weightKG", "dimensionsCM", "itemType", "isFragile", "isPerishable", "requiresCertified")
    VALUES ($1, $2, $3, $4, $5, $6, $7);
    ```

- Prisma: `prisma.deliveryOrder.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "delivery_orders" ("orderID", "senderID", "courierID", "parcelID", "pickupHubID", "dropHubID", "urgencyFactor", "quotedFee", "paymentStatus", "orderStatus")
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);
    ```

- Prisma: `prisma.trackingMilestone.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "tracking_milestones" ("milestoneID", "orderID", "status", "notes", "locationLat", "locationLng")
    VALUES ($1, $2, $3, $4, $5, $6);
    ```

- Prisma: `prisma.trackingMilestone.createMany(...)`
  - Type: BULK INSERT
  - SQL (multi-row insert):
    ```sql
    INSERT INTO "tracking_milestones" ("milestoneID", "orderID", "status", "changedAt", "notes", "locationLat", "locationLng")
    VALUES
      ($1, $2, $3, $4, $5, $6, $7),
      ($8, $9, $10, $11, $12, $13, $14);
    ```

- Prisma: `prisma.transaction.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "transactions" ("transactionID", "orderID", "amount", "status", "heldAt", "releasedAt", "platformFee", "courierPayout")
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
    ```

- Prisma: `prisma.courierLedger.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "courier_ledger" ("ledgerID", "courierID", "transactionID", "amount", "entryType")
    VALUES ($1, $2, $3, $4, $5);
    ```

- Prisma: `prisma.rating.create(...)`
  - Type: INSERT
  - SQL:
    ```sql
    INSERT INTO "ratings" ("ratingID", "orderID", "raterUserID", "raterRole", "score", "weightedContrib", "comment")
    VALUES ($1, $2, $3, $4, $5, $6, $7);
    ```

## Notes on join vs nested

- Any Prisma `include` can result in either a single join query or multiple queries. The SQL shown here is a join-style equivalent.
- Relation filters like `where: { order: { courierID } }` are shown as joins with WHERE clauses.
- Nested writes (create with related records) are shown as multiple inserts, which Prisma executes in a transaction.

If you want the exact SQL Prisma sends to Postgres, enable query logging in [lib/prisma.ts](lib/prisma.ts) (it already logs in development) and run the app. The log output shows the real SQL per request.
