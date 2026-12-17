export type Lang = "en" | "de";
export type Tab =
  | "home"
  | "menu"
  | "cart"
  | "account"
  | "admin"
  | "employee"
  | "accountant"
  | "driver"
  | "finder";
export type UserRole = "client" | "admin" | "employee" | "accountant" | "driver";
export type CardLayout = "grid" | "horizontal";
export type Category = "hot" | "room" | "cold" | "baklava" | "maamoul" | "cakes" | "custom";
export type OrderStatus = "not_processed" | "assigned_to_driver" | "delivered";
export type PaymentMethod = "cash" | "card";

export type Product = {
  id: string;
  name: string;
  de: string;
  description: string;
  descriptionDe: string;
  category: Category;
  pricesBySize: number[];
  image: string;
  vegan: boolean;
  available: boolean;
  showOnHome: boolean;
  showOnMenu: boolean;
};

export type CartItem = {
  product: Product;
  weightIndex: number;
  weight: string;
  syrup: string;
  price: number;
  quantity: number;
};

export type Driver = {
  id: string;
  name: string;
  phone: string;
  bestDistricts: string[];
  vehicle: string;
  rating: number;
};

export type OrderItemSummary = {
  productId: string;
  name: string;
  weight: string;
  syrup: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  customerEmail?: string;
  customerName: string;
  phone: string;
  district: string;
  villageDescription: string;
  paymentMethod: PaymentMethod;
  items: OrderItemSummary[];
  total: number;
  status: OrderStatus;
  assignedDriverId?: string;
  rating?: number;
  feedbackText?: string;
  createdAt: string;
};

export type RoleAccessConfig = {
  employee: {
    enabled: boolean;
    canProcessOrders: boolean;
    canAssignDrivers: boolean;
  };
  accountant: {
    enabled: boolean;
    canViewRevenue: boolean;
    canViewOrderLedger: boolean;
  };
  driver: {
    enabled: boolean;
  };
};

export type UserSession = {
  email: string;
  name: string;
  role: UserRole;
  driverId?: string;
};

export type AccountUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  driverId?: string;
};
