import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when a book is returned on time', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const returnDate = new Date('2026-12-10T12:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(0);
  });

  it('returns 0 when a book is returned early', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const returnDate = new Date('2026-12-08T09:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(0);
  });

  it('calculates the overdue fine accurately when returned late', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const returnDate = new Date('2026-12-13T12:00:00.000Z'); // 3 days late

    expect(calculateFine(dueDate, returnDate, 2)).toBe(6);
  });

  it('rounds partial overdue days up to the next full day', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const returnDate = new Date('2026-12-11T14:00:00.000Z'); // 1 day + 2 hours late -> 2 days

    expect(calculateFine(dueDate, returnDate, 1.5)).toBe(3);
  });
});