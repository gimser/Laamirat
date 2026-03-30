import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { BookingModule } from './booking/booking.module';
import { ServiceModule } from './services/service.module';
import { UserModule } from './users/user.module';

@Module({
  imports: [
    // Database configuration - Using environment variables
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'lavache_laamirat',
      autoLoadEntities: true,
      synchronize: true, // Only for development!
    }),
    // Serve Next.js static files in production
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), '.next', 'server', 'app'),
      exclude: ['/api*'],
    }),
    BookingModule,
    ServiceModule,
    UserModule,
  ],
})
export class AppModule {}
