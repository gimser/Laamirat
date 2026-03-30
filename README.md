# La vache Laamirat - Car Wash Booking System

This is a full-stack PWA built with Next.js 14 and NestJS.

## Features
- **PWA Support**: Installable on mobile, offline access.
- **Offline Booking**: Save bookings locally when offline and sync automatically when back online.
- **Admin Dashboard**: Manage bookings and update status.
- **Double Booking Prevention**: Database-level constraints and backend validation.

## Setup Instructions

### 1. Database
Run the `database.sql` script in your PostgreSQL database.

### 2. Environment Variables
Create a `.env` file based on `.env.example` and add your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=lavache_laamirat
```

### 3. Installation
```bash
npm install
```

### 4. Development
```bash
npm run dev
```

### 5. Production Build
```bash
npm run build
npm start
```

## Architecture Decisions
- **NestJS**: Used for a robust, modular backend with TypeORM for safe database operations.
- **Next.js**: Used for a modern, responsive frontend with App Router.
- **Dexie.js**: Used for IndexedDB management to handle offline state gracefully.
- **next-pwa**: Integrated for service worker management and manifest handling.
