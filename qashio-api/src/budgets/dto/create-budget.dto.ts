import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateBudgetDto {
  @ApiProperty({
    description: 'Category UUID for this budget',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  categoryId: string;

  @ApiProperty({
    description: 'Budget limit amount',
    example: 500.00,
    minimum: 0.01,
  })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  limitAmount: number;

  @ApiProperty({
    description: 'Budget period start date in ISO 8601 format',
    example: '2024-01-01T00:00:00Z',
  })
  @IsDateString()
  periodStart: string;

  @ApiProperty({
    description: 'Budget period end date in ISO 8601 format',
    example: '2024-01-31T23:59:59Z',
  })
  @IsDateString()
  periodEnd: string;

  @ApiProperty({
    description: 'Optional budget description',
    example: 'Monthly grocery budget',
    maxLength: 255,
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description?: string;
}

