
export enum VehicleStatus {
  AVAILABLE = 'Disponible',
  RENTED = 'Loué',
  MAINTENANCE = 'Maintenance',
  RESERVED = 'Réservé'
}

export enum ReservationStatus {
  PENDING = 'En attente',
  VALIDATED = 'Validée',
  CONFIRMED = 'Confirmée',
  IN_PROGRESS = 'En cours',
  COMPLETED = 'Terminée',
  CANCELLED = 'Annulée'
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  plate: string;
  type: string;
  fuel: string;
  transmission: 'Manuelle' | 'Automatique';
  pricePerDay: number;
  seats: number;
  mileage: number;
  status: VehicleStatus;
  lastMaintenance: string;
  description: string;
  features: string[];
  imageUrl: string;
  location: string;
}

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  licenseNumber: string;
  address: string;
  age?: number;
  password?: string;
  type: 'Standard' | 'Premium' | 'Business';
}

export interface Reservation {
  id: string;
  clientId: string;
  vehicleId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: ReservationStatus;
  pickupLocation: string;
  destination: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: 'Véhicule' | 'Agence';
  vehicleId?: string; // Optionnel si c'est une charge agence
}

export type AppView = 'home' | 'search' | 'vehicle-detail' | 'checkout' | 'client-dashboard' | 'admin-dashboard';
