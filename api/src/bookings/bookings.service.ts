import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  private normalizeDate(dateInput: string): Date {
    const isoDay = dateInput.slice(0, 10);
    return new Date(`${isoDay}T00:00:00.000Z`);
  }

  async listSpaces() {
    return this.prisma.space.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('endTime must be later than startTime.');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) {
      throw new NotFoundException(`Space with ID ${dto.spaceId} not found.`);
    }

    const normalizedDate = this.normalizeDate(dto.date);

    const overlappingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: normalizedDate,
        status: { not: BookingStatus.CANCELLED },
        AND: [
          { startTime: { lt: dto.endTime } },
          { endTime: { gt: dto.startTime } },
        ],
      },
    });

    if (overlappingBooking) {
      throw new ConflictException(
        `Space "${space.name}" is already booked from ${overlappingBooking.startTime} to ${overlappingBooking.endTime} on ${dto.date.slice(0, 10)}.`,
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: normalizedDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }

  async findForUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }

  async cancel(id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found.`);
    }
    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }
}