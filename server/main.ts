import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(new ValidationPipe());
  app.setGlobalPrefix('api');
  
  // Enable CORS for development
  app.enableCors();

  // In development, NestJS runs on 3001, Next.js on 3000
  // In production, NestJS runs on 3000 and serves Next.js
  const port = process.env.NODE_ENV === 'production' ? (process.env.PORT || 3000) : 3001;
  await app.listen(port, '0.0.0.0');
  console.log(`NestJS Backend is running on: http://localhost:${port}`);
}
bootstrap();
