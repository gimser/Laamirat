import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User } from '../users/user.entity';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(dto: CreateBookingDto) {
    // 1. Check for double booking
    const existing = await this.bookingRepository.findOne({
      where: {
        bookingDate: dto.bookingDate,
        timeSlot: dto.timeSlot,
      },
    });

    if (existing) {
      throw new BadRequestException('This time slot is already booked.');
    }

    // 2. Find or create user
    let user = await this.userRepository.findOne({ where: { phone: dto.phone } });
    if (!user) {
      user = this.userRepository.create({ name: dto.name, phone: dto.phone });
      await this.userRepository.save(user);
    }

    // 3. Create booking
    const booking = this.bookingRepository.create({
      bookingDate: dto.bookingDate,
      timeSlot: dto.timeSlot,
      extras: dto.extras,
      user: user,
      service: { id: dto.serviceId } as any,
    });

    return this.bookingRepository.save(booking);
  }

  async findAll(date?: string) {
    const query = this.bookingRepository.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('booking.service', 'service');

    if (date) {
      query.where('booking.bookingDate = :date', { date });
    }

    return query.orderBy('booking.bookingDate', 'DESC')
      .addOrderBy('booking.timeSlot', 'ASC')
      .getMany();
  }

  async updateStatus(id: number, status: string) {
    await this.bookingRepository.update(id, { status });
    return this.bookingRepository.findOne({ where: { id }, relations: ['user', 'service'] });
  }
}
