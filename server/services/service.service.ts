import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from './service.entity';

@Injectable()
export class ServiceService implements OnModuleInit {
  constructor(
    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
  ) {}

  async onModuleInit() {
    // Seed services if they don't exist
    const count = await this.serviceRepository.count();
    if (count === 0) {
      await this.serviceRepository.save([
        { name: 'غسل السيارات (Car Wash)', description: 'تنظيف شامل للهيكل والداخلية', price: 50, durationMinutes: 45, icon: 'car' },
        { name: 'غسل المحركات (Engine Wash)', description: 'تنظيف عميق للمحرك بأدوات متخصصة', price: 100, durationMinutes: 60, icon: 'refresh-cw' },
        { name: 'تلميع الهيكل (Body Polishing)', description: 'إعادة اللمعان وحماية الطلاء', price: 150, durationMinutes: 90, icon: 'sparkles' },
        { name: 'تنظيف داخلي عميق (Deep Interior)', description: 'تنظيف المقاعد والأرضيات بالبخار', price: 120, durationMinutes: 75, icon: 'user' },
      ]);
    }
  }

  findAll() {
    return this.serviceRepository.find();
  }
}
