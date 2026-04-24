# Courier App

Urban logistics and parcel delivery platform built with Next.js App Router, NextAuth, and Prisma.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Prisma 7 + PostgreSQL
- NextAuth credentials login

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL running locally or remotely

## Environment Setup

Create a `.env` file in the project root with:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/urban_logistics"
NEXTAUTH_SECRET="replace-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
```

Generate a strong auth secret:

```bash
openssl rand -base64 32
```

## Install and Run

```bash
npm install
npx prisma generate
npm run db:push
npm run db:seed
npm run dev
```

App URL: http://localhost:3000

## Demo Accounts

After seeding, login using password `Password123!`:

- admin@urbanlogistics.com
- sender@demo.com
- courier@demo.com

## Useful Commands

```bash
npm run dev         # Start dev server
npm run build       # Production build
npm run start       # Start production server
npm run lint        # Lint project
npm run db:push     # Sync schema to DB
npm run db:migrate  # Create and apply migration
npm run db:seed     # Seed demo data
npm run db:studio   # Open Prisma Studio
```

## Notes

- This project is configured for Prisma 7 style datasource handling (connection URL is set in `prisma.config.ts`).
- If database commands fail, confirm your PostgreSQL instance is reachable and `DATABASE_URL` is correct.
