import { IsDateString, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { BorrowStatus } from '../../generated/prisma/client';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  @IsOptional()
  @IsDateString()
  returnDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.1)
  ratePerDay?: number;
}