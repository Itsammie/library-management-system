import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findByBook(bookId: number) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new NotFoundException(`Book with ID ${bookId} not found.`);
    }

    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
            ).toFixed(1),
          )
        : 0;

    return {
      bookId,
      averageRating,
      totalReviews,
      reviews,
    };
  }

  async create(bookId: number, userId: number, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new NotFoundException(`Book with ID ${bookId} not found.`);
    }

    const existing = await this.prisma.review.findFirst({
      where: { bookId, userId },
    });

    if (existing) {
      return this.prisma.review.update({
        where: { id: existing.id },
        data: {
          rating: dto.rating,
          comment: dto.comment ?? existing.comment,
        },
        include: {
          user: { select: { id: true, name: true, role: true } },
        },
      });
    }

    return this.prisma.review.create({
      data: {
        bookId,
        userId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    });
  }

  async remove(reviewId: number, userId: number, role: Role) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });
    if (!review) {
      throw new NotFoundException(`Review with ID ${reviewId} not found.`);
    }

    if (review.userId !== userId && role !== Role.LIBRARIAN) {
      throw new ForbiddenException('You can only delete your own reviews.');
    }

    return this.prisma.review.delete({ where: { id: reviewId } });
  }
}