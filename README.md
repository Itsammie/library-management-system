# Library Management System

A full-stack library catalog, patron borrowing, study space reservation, and book review web application built with **NestJS**, **Prisma**, **PostgreSQL**, and **React (Vite)**.

## Live Deployed URLs

- **Frontend Application (Vercel):** https://library-management-system-tnnp.vercel.app
- **Backend REST API (Render):** https://library-management-system-ffbu.onrender.com
- **Public Catalog Endpoint:** https://library-management-system-ffbu.onrender.com/books
- **Public Genres Endpoint:** https://library-management-system-ffbu.onrender.com/genres
- **Public Study Spaces Endpoint:** https://library-management-system-ffbu.onrender.com/spaces

## Demo Accounts

Use the seeded accounts below to test both patron and librarian workflows on the live deployment:

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Patron** | Ada Lovelace | `patron@library.local` | `Password123!` |
| **Librarian** | Grace Hopper | `librarian@library.local` | `Password123!` |

## Features

- **Catalog Search, Filtering & Pagination:** Debounced keyword search across book titles and authors, genre filtering, multi-field sorting (`title`, `author`, `createdAt`), and paginated catalog browsing.
- **JWT Authentication & Role-Based Access Control (RBAC):** Secure user registration and login with `bcrypt` password hashing, Passport JWT strategies, and `@Roles(Role.LIBRARIAN)` route guards.
- **Persistent Reading List Context:** Global `useReducer` + React Context state persisted in `localStorage`, complete with a live navbar counter badge and automatic guest-to-account reading list merging upon sign-in.
- **Borrow Request & Automated Late Fine Tracking:** Patrons submit borrow requests directly from their reading list; librarians approve, reject, or mark items returned with automated overdue fine calculation (`$1.50/day` past due date).
- **Study Space Reservations with Conflict Detection:** Controlled booking form backed by server-side time-slot overlap validation (`409 Conflict` when double-booking a room or pod) and librarian schedule management.
- **Book Reviews & Star Ratings (Capstone Advanced Feature):** Authenticated patrons submit 1–5 star ratings and written reviews on book detail pages with real-time average rating calculation and review deletion controls.
- **Librarian Admin Dashboards:** Dedicated protected views (`/admin/requests` and `/admin/bookings`) for managing library inventory circulation and room reservations.

## Tech Stack

- **Backend (`api/`):** NestJS 11, TypeScript, Prisma ORM 7 (`@prisma/adapter-pg`), PostgreSQL, Passport JWT, `bcrypt`, `class-validator`, `@nestjs/throttler`
- **Frontend (`client/`):** React, Vite, React Router, Context API + `useReducer`, CSS3
- **Testing & Tooling:** Jest, Supertest (Unit & E2E), Postman Collection (`docs/postman_collection.json`), Render, Vercel

## Project Structure

```text
library-management-system/
├── README.md
├── DEPLOYMENT.md
├── CONTRIBUTIONS.md
├── docs/
│   ├── postman_collection.json
│   └── screenshots/
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── prisma7.config.ts
│   ├── src/
│   │   ├── auth/
│   │   ├── bookings/
│   │   ├── books/
│   │   ├── borrow-requests/
│   │   ├── genres/
│   │   ├── prisma/
│   │   ├── reviews/
│   │   ├── users/
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── test/
│       ├── app.e2e-spec.ts
│       └── jest-e2e.json
└── client/
    └── src/
        ├── components/
        │   ├── BookCard.jsx
        │   ├── BookGrid.jsx
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   └── SearchBar.jsx
        ├── context/
        │   └── ReadingListContext.jsx
        ├── pages/
        │   ├── AdminBookingsPage.jsx
        │   ├── AdminBorrowRequestsPage.jsx
        │   ├── BookDetail.jsx
        │   ├── HomePage.jsx
        │   ├── LoginPage.jsx
        │   ├── ReadingListPage.jsx
        │   ├── RegisterPage.jsx
        │   └── SpaceBookingPage.jsx
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

## Local Setup Instructions

### Prerequisites

- Node.js `v20+` and `npm`
- PostgreSQL `15+` (local instance or cloud PostgreSQL connection string)

### 1. Clone the Repository

```bash
git clone [https://github.com/Itsammie/library-management-system.git](https://github.com/Itsammie/library-management-system.git)
cd library-management-system
```

### 2. Backend Setup (`api/`)

```bash
cd api
npm install
```

Create an `api/.env` file with the following environment variables:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/library_db"
JWT_SECRET="replace-with-a-strong-random-secret"
FRONTEND_URL="http://localhost:5173"
PORT=3000
```

Generate the Prisma client, apply database migrations, seed sample records, and start the development server:

```bash
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npx prisma db seed
npm run start:dev
```

The API will run at `http://localhost:3000`.

### 3. Frontend Setup (`client/`)

Open a new terminal window and run:

```bash
cd client
npm install
```

Create a `client/.env` file:

```env
VITE_API_URL="http://localhost:3000"
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will run at `http://localhost:5173`.

### 4. Running Unit & End-to-End Tests

From the `api/` directory:

```bash
# Run unit tests (overdue fine calculator, RBAC roles guard, space booking conflict logic)
npm test

# Run end-to-end HTTP integration tests (401/403 guards, 409 slot conflict, return fine calculation)
npm run test:e2e
```

## Key API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new patron account |
| `POST` | `/auth/login` | Public | Authenticate and receive a JWT access token |
| `GET` | `/books` | Public | Search, filter by genre, sort, and paginate books |
| `GET` | `/books/:id` | Public | Retrieve details for a single book |
| `GET` | `/books/:bookId/reviews` | Public | List reviews and average star rating for a book |
| `POST` | `/books/:bookId/reviews` | Patron / Librarian | Create or update a rating and review |
| `DELETE` | `/reviews/:id` | Owner / Librarian | Delete a review |
| `POST` | `/borrow-requests` | Patron / Librarian | Submit borrow requests for selected books |
| `GET` | `/borrow-requests` | Librarian | List all patron borrow requests |
| `PATCH` | `/borrow-requests/:id` | Librarian | Approve, reject, or mark returned (calculates fines) |
| `GET` | `/spaces` | Public | List available study spaces |
| `POST` | `/bookings` | Patron / Librarian | Book a study space with overlap conflict checks |
| `GET` | `/bookings` | Librarian | View and manage all space bookings |

## Screenshots

1. **Library Catalog & Genre Filtering**
   ![Library Catalog](docs/screenshots/catalog.png)

2. **Book Detail, Star Ratings & Patron Reviews**
   ![Book Reviews and Ratings](docs/screenshots/book-reviews.png)

3. **Study Space Booking & Conflict Validation**
   ![Study Space Booking](docs/screenshots/space-booking.png)

4. **Librarian Borrow Requests & Fine Tracking**
   ![Admin Borrow Requests](docs/screenshots/admin-requests.png)

## Author

Developed and deployed by **Samuel Makokha** ([@Itsammie](https://github.com/Itsammie)).