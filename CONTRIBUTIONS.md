# Individual Contribution Log

This capstone project was designed, implemented, tested, and deployed independently by **Samuel Makokha** (`@Itsammie`).

## Samuel Makokha — Sole Full-Stack Developer

- **Week 1 (Database Modeling & Seeding):** Designed the PostgreSQL relational schema in `api/prisma/schema.prisma` (`User`, `Genre`, `Book`, `Review`, `BorrowRequest`, `Space`, `Booking`), configured Prisma 7 adapter connectivity, and authored idempotent seeding in `api/prisma/seed.ts`.
- **Week 2 (REST API, Validation & Swagger/Postman):** Implemented `BooksModule`, `GenresModule`, and `UsersModule` with DTO validation (`class-validator`), pagination, filtering, and `docs/postman_collection.json`.
- **Week 3 (Authentication & RBAC):** Built JWT authentication (`AuthModule`, `JwtStrategy`, `JwtAuthGuard`), `bcrypt` password hashing, and role-based authorization (`RolesGuard`, `@Roles(Role.LIBRARIAN)`).
- **Week 4 (Catalog Frontend):** Built the responsive React + Vite catalog UI (`HomePage`, `BookGrid`, `BookCard`, `SearchBar`, `BookDetail`) with debounced search and genre/sort controls.
- **Week 5 (Client State & Protected Routes):** Built `ReadingListContext` (`useReducer` + `localStorage` persistence + guest-to-user login merge), `Navbar` live badge count, `LoginPage`, `RegisterPage`, `ProtectedRoute`, and `SpaceBookingPage`.
- **Week 6 (Transactions, Tests, Advanced Feature & Deployment):**
  - Built `BorrowRequestsModule` with pure typed `calculateFine()` late-fee logic and `BookingsModule` with server-side slot overlap detection (`ConflictException`).
  - Built Librarian admin views (`AdminBorrowRequestsPage`, `AdminBookingsPage`) and the capstone **Book Reviews & Star Ratings** feature (`ReviewsModule` + `BookDetail.jsx`).
  - Authored Jest unit tests (`fine-calculator.spec.ts`, `roles.guard.spec.ts`, `bookings.service.spec.ts`) and Supertest E2E tests (`test/app.e2e-spec.ts`), and deployed the full stack to Render, and Vercel.