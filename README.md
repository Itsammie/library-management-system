# Library Management System

Data layer for a library book catalog built with **NestJS**, **Prisma**, and **PostgreSQL**.

## Project Structure

- `api/prisma/schema.prisma` — Relational data models (`User`, `Genre`, `Book`, `Review`) and `Role` enum.
- `api/prisma/seed.ts` — Idempotent seed script populating 5 genres, 16 books, sample users, and reviews.
- `api/src/prisma/prisma.service.ts` — NestJS injectable Prisma client managing the PostgreSQL connection lifecycle.
- `api/.env.example` — Environment variable template for `DATABASE_URL`.

## Setup & Running

1. Navigate to the API directory and install dependencies:
2. Copy `.env.example` to `.env` and add your PostgreSQL `DATABASE_URL`:
3. Run migrations, generate the Prisma client, and seed the database:
4. Start the development server:
   ## Schema Decisions

### Why `Book` References `Genre` via `genreId` Rather Than Embedding It

In `api/prisma/schema.prisma`, `Book` stores a `genreId` foreign key referencing `Genre(id)` via `@relation` rather than embedding genre strings or objects inside each `Book` row:

1. **Single Source of Truth & Update Integrity:** Genre metadata (`name`, `description`) lives in one row in the `Genre` table. Renaming a genre updates a single row rather than requiring mass updates across thousands of `Book` records.
2. **Data Consistency:** Enforcing a foreign key constraint guarantees every book maps to a valid, standardized genre and prevents inconsistent duplicates caused by typos or casing differences.
3. **Storage & Query Efficiency:** Avoiding repeated strings across every book row saves storage and lets PostgreSQL filter and join books by `genreId` quickly using integer indexes.
4. **Referential Safety:** Using `onDelete: Restrict` prevents accidentally deleting a genre while books still reference it.

### Prisma (Relational) vs. Document Database Modeling

Modeling this catalog in Prisma required defining strict schemas, explicit foreign keys (`genreId`, `bookId`, `userId`), enums (`Role`), and migrations upfront rather than embedding nested objects directly inside a parent document—trading ad-hoc document flexibility for strong referential integrity and end-to-end TypeScript type safety across relations.
