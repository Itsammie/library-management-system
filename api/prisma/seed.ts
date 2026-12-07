import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '../src/generated/prisma/client';

const connectionString = process.env.DATABASE_URL!;
const requiresSsl =
  connectionString.includes('render.com') ||
  connectionString.includes('neon.tech') ||
  connectionString.includes('sslmode=require');

const adapter = new PrismaPg({
  connectionString,
  ...(requiresSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const defaultPassword = await bcrypt.hash('Password123!', 10);

  const genreData = [
    { name: 'Science Fiction', description: 'Speculative fiction exploring future tech and space.' },
    { name: 'Fantasy', description: 'Mythic worlds, magic systems, and epic quests.' },
    { name: 'Mystery & Thriller', description: 'Suspenseful investigations and crime fiction.' },
    { name: 'Non-Fiction', description: 'Biography, science, and real-world analysis.' },
    { name: 'History', description: 'Historical accounts of civilizations and pivotal events.' },
  ];

  const genres: Record<string, number> = {};
  for (const g of genreData) {
    const record = await prisma.genre.upsert({
      where: { name: g.name },
      update: { description: g.description },
      create: g,
    });
    genres[g.name] = record.id;
  }

  const books = [
    { title: 'Dune', author: 'Frank Herbert', isbn: '978-0441172719', totalCopies: 5, genreName: 'Science Fiction' },
    { title: 'Neuromancer', author: 'William Gibson', isbn: '978-0441569595', totalCopies: 3, genreName: 'Science Fiction' },
    { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '978-0441478125', totalCopies: 4, genreName: 'Science Fiction' },
    { title: 'Project Hail Mary', author: 'Andy Weir', isbn: '978-0593135204', totalCopies: 6, genreName: 'Science Fiction' },
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '978-0547928227', totalCopies: 7, genreName: 'Fantasy' },
    { title: 'The Name of the Wind', author: 'Patrick Rothfuss', isbn: '978-0756404741', totalCopies: 4, genreName: 'Fantasy' },
    { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', isbn: '978-0547773742', totalCopies: 3, genreName: 'Fantasy' },
    { title: 'Gone Girl', author: 'Gillian Flynn', isbn: '978-0307588371', totalCopies: 5, genreName: 'Mystery & Thriller' },
    { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', isbn: '978-0307949486', totalCopies: 4, genreName: 'Mystery & Thriller' },
    { title: 'And Then There Were None', author: 'Agatha Christie', isbn: '978-0062073488', totalCopies: 6, genreName: 'Mystery & Thriller' },
    { title: 'Atomic Habits', author: 'James Clear', isbn: '978-0735211292', totalCopies: 8, genreName: 'Non-Fiction' },
    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '978-0374533557', totalCopies: 4, genreName: 'Non-Fiction' },
    { title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas', isbn: '978-0135957059', totalCopies: 5, genreName: 'Non-Fiction' },
    { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', isbn: '978-0062316097', totalCopies: 6, genreName: 'History' },
    { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '978-0393354324', totalCopies: 3, genreName: 'History' },
    { title: 'The Silk Roads', author: 'Peter Frankopan', isbn: '978-1101912379', totalCopies: 4, genreName: 'History' },
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        author: book.author,
        totalCopies: book.totalCopies,
        genreId: genres[book.genreName],
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        totalCopies: book.totalCopies,
        genreId: genres[book.genreName],
      },
    });
  }

  const spaces = [
    { name: 'Quiet Study Pod 1', capacity: 1, description: 'Individual sound-insulated desk with power outlets.' },
    { name: 'Quiet Study Pod 2', capacity: 1, description: 'Individual study booth near the reference section.' },
    { name: 'Collaborative Room A', capacity: 6, description: 'Group study room equipped with a whiteboard and display.' },
    { name: 'Collaborative Room B', capacity: 8, description: 'Large team room for group projects and discussions.' },
    { name: 'Digital Media & Research Lab', capacity: 4, description: 'Workstations with research databases and archival tools.' },
  ];

  for (const s of spaces) {
    await prisma.space.upsert({
      where: { name: s.name },
      update: { capacity: s.capacity, description: s.description },
      create: s,
    });
  }

  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.local' },
    update: { password: defaultPassword },
    create: {
      email: 'librarian@library.local',
      password: defaultPassword,
      name: 'Grace Hopper',
      role: Role.LIBRARIAN,
    },
  });

  const patron = await prisma.user.upsert({
    where: { email: 'patron@library.local' },
    update: { password: defaultPassword },
    create: {
      email: 'patron@library.local',
      password: defaultPassword,
      name: 'Ada Lovelace',
      role: Role.PATRON,
    },
  });

  console.log(
    `Seeded ${genreData.length} genres, ${books.length} books, ${spaces.length} spaces, and ${librarian.name} / ${patron.name}.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });