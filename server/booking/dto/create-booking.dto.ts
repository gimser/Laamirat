import { IsString, IsNotEmpty, IsNumber, IsDateString, IsOptional } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsNumber()
  serviceId: number;

  @IsDateString()
  bookingDate: string;

  @IsString()
  @IsNotEmpty()
  timeSlot: string;

  @IsString({ each: true })
  @IsOptional()
  extras?: string[];
}
