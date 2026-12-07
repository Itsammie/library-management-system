import { BadRequestException, ConflictException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let service: BookingsService;
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      space: { findUnique: jest.fn() },
      booking: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
    };
    service = new BookingsService(prismaMock);
  });

  it('throws BadRequestException when endTime is earlier than or equal to startTime', async () => {
    await expect(
      service.create(1, {
        spaceId: 1,
        date: '2026-12-15',
        startTime: '11:00',
        endTime: '09:00',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws ConflictException when an overlapping booking exists', async () => {
    prismaMock.space.findUnique.mockResolvedValue({ id: 1, name: 'Quiet Study Pod 1' });
    prismaMock.booking.findFirst.mockResolvedValue({
      id: 99,
      startTime: '09:00',
      endTime: '11:00',
    });

    await expect(
      service.create(2, {
        spaceId: 1,
        date: '2026-12-15',
        startTime: '10:00',
        endTime: '12:00',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('creates a confirmed booking when no overlap exists', async () => {
    prismaMock.space.findUnique.mockResolvedValue({ id: 1, name: 'Quiet Study Pod 1' });
    prismaMock.booking.findFirst.mockResolvedValue(null);
    prismaMock.booking.create.mockResolvedValue({
      id: 10,
      spaceId: 1,
      userId: 2,
      startTime: '13:00',
      endTime: '15:00',
      status: 'CONFIRMED',
    });

    const result = await service.create(2, {
      spaceId: 1,
      date: '2026-12-15',
      startTime: '13:00',
      endTime: '15:00',
    });

    expect(result.status).toBe('CONFIRMED');
    expect(prismaMock.booking.create).toHaveBeenCalledTimes(1);
  });
});