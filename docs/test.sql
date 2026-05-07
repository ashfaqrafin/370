-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.courier_ledger (
  ledgerID text NOT NULL,
  courierID text NOT NULL,
  transactionID text NOT NULL,
  amount numeric NOT NULL,
  entryType text NOT NULL,
  createdAt timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT courier_ledger_pkey PRIMARY KEY (ledgerID),
  CONSTRAINT courier_ledger_courierID_fkey FOREIGN KEY (courierID) REFERENCES public.freelance_couriers(courierID),
  CONSTRAINT courier_ledger_transactionID_fkey FOREIGN KEY (transactionID) REFERENCES public.transactions(transactionID)
);
CREATE TABLE public.delivery_orders (
  orderID text NOT NULL,
  senderID text NOT NULL,
  courierID text,
  parcelID text NOT NULL,
  pickupHubID text,
  dropHubID text,
  urgencyFactor double precision NOT NULL DEFAULT 1.0,
  quotedFee numeric NOT NULL,
  paymentStatus text NOT NULL DEFAULT 'PENDING'::text,
  orderStatus text NOT NULL DEFAULT 'PENDING'::text,
  placedAt timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT delivery_orders_pkey PRIMARY KEY (orderID),
  CONSTRAINT delivery_orders_dropHubID_fkey FOREIGN KEY (dropHubID) REFERENCES public.urban_hubs(hubID),
  CONSTRAINT delivery_orders_senderID_fkey FOREIGN KEY (senderID) REFERENCES public.senders(senderID),
  CONSTRAINT delivery_orders_courierID_fkey FOREIGN KEY (courierID) REFERENCES public.freelance_couriers(courierID),
  CONSTRAINT delivery_orders_parcelID_fkey FOREIGN KEY (parcelID) REFERENCES public.parcels(parcelID),
  CONSTRAINT delivery_orders_pickupHubID_fkey FOREIGN KEY (pickupHubID) REFERENCES public.urban_hubs(hubID)
);
CREATE TABLE public.freelance_couriers (
  courierID text NOT NULL,
  userID text NOT NULL,
  vehicleType text,
  certificationLevel text NOT NULL DEFAULT 'STANDARD'::text,
  trustIndex double precision NOT NULL DEFAULT 5.0,
  walletBalance numeric NOT NULL DEFAULT 0,
  isAvailable boolean NOT NULL DEFAULT true,
  currentZoneID text,
  CONSTRAINT freelance_couriers_pkey PRIMARY KEY (courierID),
  CONSTRAINT freelance_couriers_userID_fkey FOREIGN KEY (userID) REFERENCES public.users(userID),
  CONSTRAINT freelance_couriers_currentZoneID_fkey FOREIGN KEY (currentZoneID) REFERENCES public.zones(zoneID)
);
CREATE TABLE public.incentive_multipliers (
  multiplierID text NOT NULL,
  zoneID text NOT NULL,
  multiplierType text NOT NULL,
  factor double precision NOT NULL,
  startTime timestamp without time zone NOT NULL,
  endTime timestamp without time zone NOT NULL,
  isActive boolean NOT NULL DEFAULT true,
  CONSTRAINT incentive_multipliers_pkey PRIMARY KEY (multiplierID),
  CONSTRAINT incentive_multipliers_zoneID_fkey FOREIGN KEY (zoneID) REFERENCES public.zones(zoneID)
);
CREATE TABLE public.parcels (
  parcelID text NOT NULL,
  weightKG double precision NOT NULL,
  dimensionsCM text,
  itemType text NOT NULL,
  isFragile boolean NOT NULL DEFAULT false,
  isPerishable boolean NOT NULL DEFAULT false,
  requiresCertified boolean NOT NULL DEFAULT false,
  CONSTRAINT parcels_pkey PRIMARY KEY (parcelID)
);
CREATE TABLE public.ratings (
  ratingID text NOT NULL,
  orderID text NOT NULL,
  raterUserID text NOT NULL,
  raterRole text NOT NULL,
  score integer NOT NULL,
  weightedContrib double precision NOT NULL,
  comment text,
  createdAt timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT ratings_pkey PRIMARY KEY (ratingID),
  CONSTRAINT ratings_orderID_fkey FOREIGN KEY (orderID) REFERENCES public.delivery_orders(orderID),
  CONSTRAINT ratings_raterUserID_fkey FOREIGN KEY (raterUserID) REFERENCES public.users(userID)
);
CREATE TABLE public.senders (
  senderID text NOT NULL,
  userID text NOT NULL,
  defaultPickupAddr text,
  billingInfo text,
  preferredZoneID text,
  CONSTRAINT senders_pkey PRIMARY KEY (senderID),
  CONSTRAINT senders_userID_fkey FOREIGN KEY (userID) REFERENCES public.users(userID),
  CONSTRAINT senders_preferredZoneID_fkey FOREIGN KEY (preferredZoneID) REFERENCES public.zones(zoneID)
);
CREATE TABLE public.tracking_milestones (
  milestoneID text NOT NULL,
  orderID text NOT NULL,
  status text NOT NULL,
  changedAt timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  locationLat double precision,
  locationLng double precision,
  notes text,
  CONSTRAINT tracking_milestones_pkey PRIMARY KEY (milestoneID),
  CONSTRAINT tracking_milestones_orderID_fkey FOREIGN KEY (orderID) REFERENCES public.delivery_orders(orderID)
);
CREATE TABLE public.transactions (
  transactionID text NOT NULL,
  orderID text NOT NULL,
  amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'HELD'::text,
  heldAt timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  releasedAt timestamp without time zone,
  platformFee numeric NOT NULL,
  courierPayout numeric NOT NULL,
  CONSTRAINT transactions_pkey PRIMARY KEY (transactionID),
  CONSTRAINT transactions_orderID_fkey FOREIGN KEY (orderID) REFERENCES public.delivery_orders(orderID)
);
CREATE TABLE public.urban_hubs (
  hubID text NOT NULL,
  hubName text NOT NULL,
  address text NOT NULL,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  zoneID text NOT NULL,
  capacity integer NOT NULL,
  currentLoad integer NOT NULL DEFAULT 0,
  CONSTRAINT urban_hubs_pkey PRIMARY KEY (hubID),
  CONSTRAINT urban_hubs_zoneID_fkey FOREIGN KEY (zoneID) REFERENCES public.zones(zoneID)
);
CREATE TABLE public.users (
  userID text NOT NULL,
  email text NOT NULL,
  phone text,
  passwordHash text NOT NULL,
  createdAt timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  activeRole text NOT NULL DEFAULT 'SENDER'::text,
  CONSTRAINT users_pkey PRIMARY KEY (userID)
);
CREATE TABLE public.zones (
  zoneID text NOT NULL,
  zoneName text NOT NULL,
  zoneType text NOT NULL,
  cityName text NOT NULL,
  isInterCity boolean NOT NULL DEFAULT false,
  boundaryGeoJSON text,
  CONSTRAINT zones_pkey PRIMARY KEY (zoneID)
);