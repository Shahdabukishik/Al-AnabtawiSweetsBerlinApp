export type Lang = "en" | "de";
export type Tab =
  | "home"
  | "menu"
  | "plate"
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
export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "failed_delivery";
export type DeliveryStage = "assigned" | "picked_up" | "on_the_way" | "delivered" | "failed";
export type PaymentMethod = "cash" | "card";

export type ProductVariant = {
  id: string;
  size: string;
  price: number;
  sortOrder: number;
};

export type CategoryItem = {
  id: string;
  nameEn: string;
  nameDe: string;
  sortOrder: number;
  isActive: boolean;
};

export type Product = {
  id: string;
  name: string;
  de: string;
  description: string;
  descriptionDe: string;
  category: Category;
  categoryId?: string | null;
  categoryNameEn?: string | null;
  categoryNameDe?: string | null;
  variants?: ProductVariant[];
  isFromBackend?: boolean;
  pricesBySize: number[];
  image: string;
  vegan: boolean;
  available: boolean;
  showOnHome: boolean;
  showOnMenu: boolean;
};

export type CartItem = {
  id: string;
  product: Product;
  variantId?: string;
  weightIndex: number;
  weight: string;
  syrup: string;
  price: number;
  quantity: number;
  isCustomPlate?: boolean;
  plateSummary?: string;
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
  deliveryStage?: DeliveryStage;
  failureReason?: string;
  reshipRequested?: boolean;
  reshipReason?: string;
  originalOrderId?: string;
  assignedDriverId?: string;
  rating?: number;
  feedbackText?: string;
  createdAt: string;
  createdAtMs: number;
  isFromBackend?: boolean;
  orderNumber?: number;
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
  id?: string;
  email: string;
  name: string;
  phone?: string | null;
  role: UserRole;
  driverId?: string;
  isAuthenticated?: boolean;
};

export type AccountUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  driverId?: string;
};

export type SavedPlateItem = {
  productId: string;
  productName: string;
  productNameDe: string;
  weightIndex: number;
  weight: string;
  price: number;
  image: string;
};

export type SavedPlate = {
  id: string;
  name: string;
  userEmail: string;
  syrup: string;
  entries: SavedPlateItem[];
  total: number;
  createdAt: string;
};
