
export type UserRole = "ADMIN" | "AUDITOR" | "TECHNICIAN";

export interface User {
  id: number;
  username: string;
  role: UserRole;
}

export interface Pallet {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
}

export interface WarehouseLocation {
  id: number;
  code: string;
  row: number;
  column: number;
  is_transfer_point: boolean;
  occupied: boolean;
  pallet: Pallet | null;
}

export interface Shuttle {
  identifier: string;
  status: string;
  battery_percentage: number;
}

export interface OccupancySnapshot {
  date: string;
  occupied_count: number;
  free_count: number;
}
