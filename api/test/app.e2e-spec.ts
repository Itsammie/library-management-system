import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { BorrowStatus, Role } from '../src/generated/prisma/client';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Library Management System (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let patronToken: string;
  let librarianToken: string;

  const mockPrisma = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    book: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
    },
    space: {
      findMany: jest.fn().mockResolvedValue([{ id: 1, name: 'Quiet Study Pod 1' }]),
      findUnique: jest.fn().mockResolvedValue({ id: 1, name: 'Quiet Study Pod 1' }),
    },
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
    },
    borrowRequest: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
    },
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    jwtService = moduleFixture.get(JwtService);
    patronToken = jwtService.sign({
      sub: 2,
      email: 'patron@library.local',
      role: Role.PATRON,
    });
    librarianToken = jwtService.sign({
      sub: 1,
      email: 'librarian@library.local',
      role: Role.LIBRARIAN,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects unauthenticated access to protected routes (401)', () => {
    return request(app.getHttpServer()).get('/borrow-requests').expect(401);
  });

  it('blocks a PATRON from librarian-only borrow-requests admin endpoint (403)', () => {
    return request(app.getHttpServer())
      .get('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(403);
  });

  it('allows a LIBRARIAN to list all borrow requests (200)', () => {
    return request(app.getHttpServer())
      .get('/borrow-requests')
      .set('Authorization', `Bearer ${librarianToken}`)
      .expect(200);
  });

  it('returns 409 Conflict when booking an overlapping time slot', async () => {
    mockPrisma.booking.findFirst.mockResolvedValueOnce({
      id: 5,
      spaceId: 1,
      startTime: '09:00',
      endTime: '11:00',
    });

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: 1,
        date: '2026-12-20',
        startTime: '10:00',
        endTime: '12:00',
      })
      .expect(409);
  });

  it('computes fineAmount when a librarian marks an overdue request as RETURNED', async () => {
    const dueDate = new Date('2026-12-01T12:00:00.000Z');
    const returnDate = '2026-12-05T12:00:00.000Z';

    mockPrisma.borrowRequest.findUnique.mockResolvedValueOnce({
      id: 1,
      userId: 2,
      bookId: 1,
      status: BorrowStatus.APPROVED,
      dueDate,
      returnedAt: null,
      fineAmount: 0,
    });

    mockPrisma.borrowRequest.update.mockImplementationOnce(({ data }) =>
      Promise.resolve({
        id: 1,
        status: data.status,
        returnedAt: data.returnedAt,
        fineAmount: data.fineAmount,
      }),
    );

    const res = await request(app.getHttpServer())
      .patch('/borrow-requests/1')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'RETURNED', returnDate })
      .expect(200);

    expect(res.body.fineAmount).toBe(6);
  });
});