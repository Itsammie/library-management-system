import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '../src/generated/prisma/client';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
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
    { title: 'Dune', author: 'Frank Herbert', isbn: '978-0441172719', genreName: 'Science Fiction' },
    { title: 'Neuromancer', author: 'William Gibson', isbn: '978-0441569595', genreName: 'Science Fiction' },
    { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '978-0441478125', genreName: 'Science Fiction' },
    { title: 'Project Hail Mary', author: 'Andy Weir', isbn: '978-0593135204', genreName: 'Science Fiction' },
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '978-0547928227', genreName: 'Fantasy' },
    { title: 'The Name of the Wind', author: 'Patrick Rothfuss', isbn: '978-0756404741', genreName: 'Fantasy' },
    { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', isbn: '978-0547773742', genreName: 'Fantasy' },
    { title: 'Gone Girl', author: 'Gillian Flynn', isbn: '978-0307588371', genreName: 'Mystery & Thriller' },
    { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', isbn: '978-0307949486', genreName: 'Mystery & Thriller' },
    { title: 'And Then There Were None', author: 'Agatha Christie', isbn: '978-0062073488', genreName: 'Mystery & Thriller' },
    { title: 'Atomic Habits', author: 'James Clear', isbn: '978-0735211292', genreName: 'Non-Fiction' },
    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '978-0374533557', genreName: 'Non-Fiction' },
    { title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas', isbn: '978-0135957059', genreName: 'Non-Fiction' },
    { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', isbn: '978-0062316097', genreName: 'History' },
    { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '978-0393354324', genreName: 'History' },
    { title: 'The Silk Roads', author: 'Peter Frankopan', isbn: '978-1101912379', genreName: 'History' },
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: { title: book.title, author: book.author, genreId: genres[book.genreName] },
      create: { title: book.title, author: book.author, isbn: book.isbn, genreId: genres[book.genreName] },
    });
  }

  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.local' },
    update: {},
    create: { email: 'librarian@library.local', name: 'Grace Hopper', role: Role.LIBRARIAN },
  });

  const patron = await prisma.user.upsert({
    where: { email: 'patron@library.local' },
    update: {},
    create: { email: 'patron@library.local', name: 'Ada Lovelace', role: Role.PATRON },
  });

  const dune = await prisma.book.findUnique({ where: { isbn: '978-0441172719' } });
  if (dune) {
    const existingReview = await prisma.review.findFirst({ where: { bookId: dune.id, userId: patron.id } });
    if (!existingReview) {
      await prisma.review.create({
        data: {
          bookId: dune.id,
          userId: patron.id,
          rating: 5,
          comment: 'A landmark world-building achievement in science fiction.',
        },
      });
    }
  }

  console.log(`Seeded ${genreData.length} genres, ${books.length} books, and ${librarian.name} / ${patron.name}.`);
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