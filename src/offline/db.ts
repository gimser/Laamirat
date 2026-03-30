import Dexie, { type Table } from 'dexie';

export interface OfflineBooking {
  id?: number;
  name: string;
  phone: string;
  serviceId: number;
  extras?: string[];
  bookingDate: string;
  timeSlot: string;
  synced: boolean;
}

export class MyDatabase extends Dexie {
  bookings!: Table<OfflineBooking>;

  constructor() {
    super('CarWashDB');
    this.version(2).stores({
      bookings: '++id, synced'
    });
  }
}

export const db = new MyDatabase();

export const syncOfflineBookings = async () => {
  const offlineBookings = await db.bookings.where({ synced: false }).toArray();
  
  for (const booking of offlineBookings) {
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking),
      });
      
      if (response.ok) {
        await db.bookings.update(booking.id!, { synced: true });
      }
    } catch (error) {
      console.error('Failed to sync booking:', error);
    }
  }
};
