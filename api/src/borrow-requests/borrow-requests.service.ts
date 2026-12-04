import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const DEFAULT_LOAN_DAYS = 14;
const DEFAULT_RATE_PER_DAY = 1.5;

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const requestedIds = new Set<number>();
    if (dto.bookId) requestedIds.add(dto.bookId);
    if (dto.bookIds) {
      for (const id of dto.bookIds) requestedIds.add(id);
    }

    const ids = Array.from(requestedIds);
    if (ids.length === 0) {
      throw new BadRequestException('Provide either bookId or bookIds.');
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: ids } },
    });

    if (books.length !== ids.length) {
      throw new NotFoundException('One or more requested books were not found.');
    }

    const unavailable = books.find((b) => !b.available || b.totalCopies < 1);
    if (unavailable) {
      throw new BadRequestException(`Book "${unavailable.title}" is currently unavailable.`);
    }

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);

    const created = await this.prisma.$transaction(
      ids.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            dueDate,
            status: BorrowStatus.PENDING,
          },
          include: {
            book: true,
            user: { select: { id: true, name: true, email: true, role: true } },
          },
        }),
      ),
    );

    return created.length === 1 ? created[0] : created;
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        book: true,
        user: { select: { id: true, name: true, email: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findForUser(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request with ID ${id} not found`);
    }

    let returnedAt = existing.returnedAt;
    let fineAmount = existing.fineAmount;

    if (dto.status === BorrowStatus.RETURNED) {
      returnedAt = dto.returnDate ? new Date(dto.returnDate) : new Date();
      const rate = dto.ratePerDay ?? DEFAULT_RATE_PER_DAY;
      fineAmount = calculateFine(existing.dueDate, returnedAt, rate);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        returnedAt,
        fineAmount,
      },
      include: {
        book: true,
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    });
  }
}