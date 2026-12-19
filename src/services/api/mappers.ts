import type {
  AccountUser,
  Category,
  DeliveryStage,
  Order,
  OrderStatus,
  Product,
  UserRole,
} from "@/features/store/types";
import type {
  BackendAuthProfile,
  BackendDeliveryStatus,
  BackendOrder,
  BackendOrderStatus,
  BackendProduct,
  BackendSyrupPreference,
  BackendUserRole,
} from "./endpoints";

export function getProductImageSource(image: string): { uri: string } | null {
  const trimmed = (image ?? "").trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return { uri: trimmed };
  }
  return null;
}

export function compareProductsByNameAndDescription(a: Product, b: Product): number {
  const nameCmp = a.name.trim().localeCompare(b.name.trim(), undefined, { sensitivity: "base" });
  if (nameCmp !== 0) return nameCmp;
  return a.description
    .trim()
    .localeCompare(b.description.trim(), undefined, { sensitivity: "base" });
}

export function mapBackendRole(role: BackendUserRole): UserRole {
  switch (role) {
    case "ADMIN":
      return "admin";
    case "EMPLOYEE":
      return "employee";
    case "ACCOUNTANT":
      return "accountant";
    case "DRIVER":
      return "driver";
    case "CUSTOMER":
    default:
      return "client";
  }
}

export function mapFrontendRole(role: UserRole): BackendUserRole {
  switch (role) {
    case "admin":
      return "ADMIN";
    case "employee":
      return "EMPLOYEE";
    case "accountant":
      return "ACCOUNTANT";
    case "driver":
      return "DRIVER";
    case "client":
    default:
      return "CUSTOMER";
  }
}

export function mapSyrupToBackend(syrup: string): BackendSyrupPreference {
  if (syrup === "light") return "LIGHT_SYRUP";
  if (syrup === "separate") return "SEPARATE_SIDE_SYRUP_JUG";
  return "STANDARD_SYRUP";
}

function guessCategorySlug(nameEn?: string | null): Category {
  const lower = (nameEn ?? "").toLowerCase();
  if (lower.includes("cake") || lower.includes("kuchen")) return "cakes";
  if (lower.includes("baklava") || lower.includes("kunafa")) return "baklava";
  if (lower.includes("maamoul") || lower.includes("barazek")) return "maamoul";
  if (lower.includes("cold") || lower.includes("chilled")) return "cold";
  if (lower.includes("hot") || lower.includes("warm")) return "hot";
  if (lower.includes("custom")) return "custom";
  return "room";
}

export function mapBackendProduct(p: BackendProduct, featuredIds: Set<string>, fallbackShowHome: boolean): Product {
  const sortedVariants = [...(p.variants ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const pricesBySize = sortedVariants.length > 0 ? sortedVariants.map((v) => Number(v.price)) : [0];
  return {
    id: p.id,
    name: p.nameEn,
    de: p.nameDe || p.nameEn,
    description: p.descriptionEn ?? "",
    descriptionDe: p.descriptionDe ?? p.descriptionEn ?? "",
    category: guessCategorySlug(p.category?.nameEn),
    categoryId: p.categoryId ?? p.category?.id ?? null,
    categoryNameEn: p.category?.nameEn ?? null,
    categoryNameDe: p.category?.nameDe ?? null,
    variants: sortedVariants.map((v) => ({
      id: v.id,
      size: v.size,
      price: Number(v.price),
      sortOrder: v.sortOrder,
    })),
    isFromBackend: true,
    pricesBySize,
    image: p.imageUrl ?? "",
    vegan: Boolean(p.isVegan),
    available: p.visibility !== "HIDDEN",
    showOnHome: p.showOnHome ?? (fallbackShowHome || featuredIds.has(p.id)),
    showOnMenu: p.showOnMenu ?? true,
  };
}

function mapBackendOrderStatus(
  status: BackendOrderStatus,
  deliveryStatus?: BackendDeliveryStatus | null,
): OrderStatus {
  if (deliveryStatus === "FAILED") return "failed_delivery";
  switch (status) {
    case "PENDING":
      return "placed";
    case "CONFIRMED":
      return "confirmed";
    case "PREPARING":
    case "READY":
      return "preparing";
    case "OUT_FOR_DELIVERY":
      return "out_for_delivery";
    case "COMPLETED":
      return "delivered";
    case "CANCELLED":
      return "cancelled";
    default:
      return "placed";
  }
}

function mapBackendDeliveryStage(status?: BackendDeliveryStatus | null): DeliveryStage | undefined {
  switch (status) {
    case "ASSIGNED":
      return "assigned";
    case "PICKED_UP":
      return "picked_up";
    case "ON_THE_WAY":
      return "on_the_way";
    case "DELIVERED":
      return "delivered";
    case "FAILED":
      return "failed";
    default:
      return undefined;
  }
}

export function mapBackendOrder(o: BackendOrder): Order {
  const deliveryStatus = o.delivery_status ?? o.deliveries?.status ?? null;
  const createdMs = Date.parse(o.created_at) || Date.now();
  return {
    id: o.id,
    orderNumber: o.order_number ? Number(o.order_number) : undefined,
    customerEmail: o.customer_email ?? undefined,
    customerName: o.customer_name,
    phone: o.customer_phone,
    district: o.delivery_city ?? (o.fulfillment_type === "PICKUP" ? "Store Pickup" : "Berlin"),
    villageDescription:
      [o.delivery_address, o.delivery_additional_details].filter(Boolean).join(" · ") ||
      "Standard delivery",
    paymentMethod: o.payment_method === "CARD" ? "card" : "cash",
    items: (o.order_items ?? []).map((item) => ({
      productId: item.product_id ?? "",
      name: item.product_name_en,
      weight: item.variant_size,
      syrup:
        item.syrup_preference === "LIGHT_SYRUP"
          ? "light"
          : item.syrup_preference === "SEPARATE_SIDE_SYRUP_JUG"
            ? "separate"
            : "standard",
      quantity: item.quantity,
      price: Number(item.unit_price),
    })),
    total: Number(o.total),
    status: mapBackendOrderStatus(o.order_status, deliveryStatus),
    deliveryStage: mapBackendDeliveryStage(deliveryStatus),
    failureReason: o.delivery_failure_reason ?? o.deliveries?.failure_reason ?? undefined,
    assignedDriverId: o.deliveries?.driver_id ?? undefined,
    createdAt: new Date(createdMs).toLocaleString(),
    createdAtMs: createdMs,
    isFromBackend: true,
  };
}

export function mapBackendAccount(u: BackendAuthProfile): AccountUser {
  const role = mapBackendRole(u.role);
  return {
    id: u.id,
    name: u.fullName || u.email?.split("@")[0] || "User",
    email: u.email ?? "",
    phone: u.phone ?? "",
    role,
    driverId: role === "driver" ? u.id : undefined,
  };
}
