export interface MenuCategory { categoryId?: number; categoryName: string; description?: string; active: boolean; }

export interface MenuItem {
  menuItemId?: number; itemCode: string; itemName: string;
  category: { categoryId: number; categoryName?: string };
  price: number; dietaryLabel: string; availabilityStatus: string;
}

export interface DiningTable {
  tableId?: number; tableNumber: string; seatingCapacity: number; sectionName: string; tableStatus: string;
}

export interface Customer { customerId?: number; customerName: string; phone: string; email?: string; notes?: string; }

export interface Reservation {
  reservationId?: number; reservationCode?: string;
  customer: { customerId: number; customerName?: string; phone?: string };
  diningTable: { tableId: number; tableNumber?: string; seatingCapacity?: number; sectionName?: string };
  reservationDate: string; startTime: string; endTime: string; guestCount: number;
  status?: string; specialRequest?: string;
}

export interface Dashboard {
  todayTotal: number; todayBooked: number; todayCheckedIn: number; todayCancelled: number;
  totalTables: number; activeTables: number; occupiedTables: number;
  customers: number; menuItems: number; availableMenuItems: number;
  todayReservations: Reservation[];
}
