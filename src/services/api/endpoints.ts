import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { apiClient } from "./client";
import { getSupabaseClient, supabase } from "@/services/supabase/client";

WebBrowser.maybeCompleteAuthSession();

function parseAuthParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const [, queryAndHash = ""] = url.split("?");
  const [query = "", hashFromQuery = ""] = queryAndHash.split("#");
  const hashOnly = url.includes("?") ? hashFromQuery : (url.split("#")[1] ?? "");

  for (const part of [query, hashOnly]) {
    if (!part) continue;
    for (const pair of part.split("&")) {
      const idx = pair.indexOf("=");
      if (idx === -1) continue;
      const key = decodeURIComponent(pair.slice(0, idx));
      const value = decodeURIComponent(pair.slice(idx + 1).replace(/\+/g, " "));
      params[key] = value;
    }
  }
  return params;
}

export type BackendUserRole = "CUSTOMER" | "ADMIN" | "EMPLOYEE" | "ACCOUNTANT" | "DRIVER";
export type BackendOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "OUT_FOR_DELIVERY"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";
export type BackendDeliveryStatus = "ASSIGNED" | "PICKED_UP" | "ON_THE_WAY" | "DELIVERED" | "FAILED";
export type BackendPaymentMethod = "CASH" | "CARD";
export type BackendFulfillmentType = "DELIVERY" | "PICKUP";
export type BackendSyrupPreference = "LIGHT_SYRUP" | "STANDARD_SYRUP" | "SEPARATE_SIDE_SYRUP_JUG";

export type BackendAuthProfile = {
  id: string;
  email: string | null;
  fullName: string | null;
  phone: string | null;
  role: BackendUserRole;
};

export type BackendCategory = {
  id: string;
  nameEn: string;
  nameDe: string;
  sortOrder: number;
  isActive: boolean;
};

export type BackendProductVariant = {
  id: string;
  size: string;
  price: number;
  sortOrder: number;
};

export type BackendProduct = {
  id: string;
  nameEn: string;
  nameDe: string;
  descriptionEn?: string | null;
  descriptionDe?: string | null;
  categoryId?: string | null;
  category?: { id: string; nameEn: string; nameDe: string } | null;
  imageUrl?: string | null;
  isVegan: boolean;
  visibility?: "VISIBLE" | "HIDDEN";
  showOnHome?: boolean;
  showOnMenu?: boolean;
  sortOrder: number;
  variants: BackendProductVariant[];
};

export type BackendOrderItem = {
  id: string;
  product_id?: string | null;
  variant_id?: string | null;
  product_name_en: string;
  product_name_de: string;
  variant_size: string;
  unit_price: string | number;
  quantity: number;
  subtotal: string | number;
  type: "NORMAL" | "CUSTOM_PLATE";
  syrup_preference: BackendSyrupPreference;
};

export type BackendOrder = {
  id: string;
  order_number?: number | string;
  customer_id?: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  fulfillment_type: BackendFulfillmentType;
  delivery_address?: string | null;
  delivery_city?: string | null;
  delivery_postal_code?: string | null;
  delivery_additional_details?: string | null;
  order_status: BackendOrderStatus;
  delivery_status?: BackendDeliveryStatus;
  delivery_failure_reason?: string | null;
  payment_method: BackendPaymentMethod;
  subtotal: string | number;
  delivery_fee: string | number;
  total: string | number;
  created_at: string;
  order_items?: BackendOrderItem[];
  deliveries?: {
    driver_id?: string | null;
    status?: BackendDeliveryStatus;
    failure_reason?: string | null;
  } | null;
};

export type BackendReviewStats = {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<string, number>;
};

export type CheckoutPayload = {
  customerName: string;
  customerPhone: string;
  orderType: BackendFulfillmentType;
  paymentMethod: BackendPaymentMethod;
  address?: {
    addressLine: string;
    city: string;
    postalCode?: string;
    additionalDetails?: string;
  };
  addressLabel?: string;
  items?: { productId: string; variantId: string; quantity: number }[];
  idempotencyKey?: string;
};

let lastHandledOAuthUrl: string | null = null;

function toOAuthSafeHost(hostUri: string): string {
  const match = /^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/.exec(hostUri.trim());
  if (!match) return hostUri;
  const ip = match[1]!;
  const port = match[2] ?? "";
  if (ip === "127.0.0.1" || ip === "0.0.0.0") return hostUri;
  return `${ip.replace(/\./g, "-")}.sslip.io${port}`;
}

export function getGoogleRedirectUri(): string {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return window.location.origin;
  }
  const hostUri = Constants.expoConfig?.hostUri;
  const isExpoGo =
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    Constants.appOwnership === "expo";
  console.log("[OAuth] env:", {
    executionEnvironment: Constants.executionEnvironment,
    appOwnership: Constants.appOwnership,
    hostUri,
    dev: __DEV__,
  });
  if ((isExpoGo || __DEV__) && hostUri) {
    return `exp://${toOAuthSafeHost(hostUri)}/--/auth/callback`;
  }
  return Linking.createURL("auth/callback");
}

export async function completeOAuthFromUrl(url: string): Promise<Session | null> {
  if (!url || !url.includes("auth/callback") && !url.includes("access_token=") && !url.includes("code=")) {
    return null;
  }
  if (url === lastHandledOAuthUrl) {
    return authApi.getSession();
  }
  const client = getSupabaseClient();
  const params = parseAuthParams(url);
  if (params.error_description || params.error) {
    lastHandledOAuthUrl = url;
    throw new Error(params.error_description || params.error);
  }
  if (params.code) {
    lastHandledOAuthUrl = url;
    const exchanged = await client.auth.exchangeCodeForSession(params.code);
    if (exchanged.error) throw exchanged.error;
    return exchanged.data.session;
  }
  if (params.access_token && params.refresh_token) {
    lastHandledOAuthUrl = url;
    const restored = await client.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    if (restored.error) throw restored.error;
    return restored.data.session;
  }
  return null;
}

export const authApi = {
  signInWithPassword: async (email: string, password: string) => {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },
  signUpWithPassword: async (email: string, password: string, fullName?: string) => {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: fullName ? { data: { full_name: fullName } } : undefined,
    });
    if (error) throw error;
    return data;
  },
  signInWithGoogle: async (): Promise<{
    cancelled: boolean;
    redirected: boolean;
    session: Session | null;
    redirectTo: string;
  }> => {
    const client = getSupabaseClient();
    const redirectTo = getGoogleRedirectUri();
    console.log("[OAuth] redirectTo:", redirectTo);

    const { data, error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        skipBrowserRedirect: Platform.OS !== "web",
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) throw error;

    if (Platform.OS === "web") {
      return { cancelled: false, redirected: true, session: null, redirectTo };
    }

    if (!data?.url) {
      throw new Error("Could not initialize Google sign-in URL.");
    }

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    console.log("[OAuth] browser result:", result.type);
    if (result.type !== "success" || !result.url) {
      const existing = await client.auth.getSession();
      if (existing.data.session) {
        return { cancelled: false, redirected: false, session: existing.data.session, redirectTo };
      }
      return { cancelled: true, redirected: false, session: null, redirectTo };
    }

    const sessionFromUrl = await completeOAuthFromUrl(result.url);
    if (sessionFromUrl) {
      return { cancelled: false, redirected: false, session: sessionFromUrl, redirectTo };
    }

    const current = await client.auth.getSession();
    if (!current.data.session) {
      throw new Error("Google sign-in completed, but no session token was returned.");
    }
    return { cancelled: false, redirected: false, session: current.data.session, redirectTo };
  },
  onAuthStateChange: (callback: (event: AuthChangeEvent, session: Session | null) => void) => {
    if (!supabase) return () => undefined;
    const { data } = supabase.auth.onAuthStateChange(callback);
    return () => data.subscription.unsubscribe();
  },
  signOut: async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  },
  getSession: async () => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session;
  },
  syncProfile: async (): Promise<BackendAuthProfile> => {
    const { data } = await apiClient.post<BackendAuthProfile>("/auth/sync");
    return data;
  },
  getMe: async (): Promise<BackendAuthProfile> => {
    const { data } = await apiClient.get<BackendAuthProfile>("/auth/me");
    return data;
  },
};

export const catalogApi = {
  listCategories: async (): Promise<BackendCategory[]> => {
    const { data } = await apiClient.get<{ data: BackendCategory[] }>("/categories");
    return data.data ?? [];
  },
  listProducts: async (params?: {
    categoryId?: string;
    search?: string;
    isVegan?: boolean;
    page?: number;
    limit?: number;
  }) => {
    const { data } = await apiClient.get<{
      data: BackendProduct[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>("/products", { params: { limit: 100, ...params } });
    return data;
  },
  getFeaturedProducts: async (): Promise<BackendProduct[]> => {
    const { data } = await apiClient.get<BackendProduct[] | { data: BackendProduct[] }>(
      "/products/featured",
    );
    return Array.isArray(data) ? data : (data.data ?? []);
  },
  updateProductVisibility: async (
    id: string,
    payload: { visibility?: "VISIBLE" | "HIDDEN"; showOnHome?: boolean; showOnMenu?: boolean },
  ) => {
    const { data } = await apiClient.patch(`/products/${id}/visibility`, payload);
    return data;
  },
  deleteProduct: async (id: string) => {
    const { data } = await apiClient.delete(`/products/${id}`);
    return data;
  },
};

export const cartApi = {
  get: async () => {
    const { data } = await apiClient.get("/cart");
    return data;
  },
  addItem: async (payload: {
    productVariantId: string;
    quantity: number;
    syrupPreference: BackendSyrupPreference;
  }) => {
    const { data } = await apiClient.post("/cart/items", payload);
    return data;
  },
  clear: async () => {
    const { data } = await apiClient.delete("/cart");
    return data;
  },
};

export const ordersApi = {
  checkout: async (payload: CheckoutPayload): Promise<BackendOrder> => {
    const { data } = await apiClient.post<BackendOrder>("/orders/checkout", payload);
    return data;
  },
  listMyOrders: async (): Promise<BackendOrder[]> => {
    const { data } = await apiClient.get<{ data: BackendOrder[] }>("/orders/my-orders");
    return data.data ?? [];
  },
  listStaffOrders: async (params?: { status?: BackendOrderStatus; page?: number; limit?: number }) => {
    const { data } = await apiClient.get<{
      data: BackendOrder[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>("/orders", { params: { limit: 50, ...params } });
    return data;
  },
  updateOrderStatus: async (orderId: string, status: BackendOrderStatus) => {
    const { data } = await apiClient.patch<BackendOrder>(`/orders/${orderId}/status`, { status });
    return data;
  },
  assignDriver: async (orderId: string, driverId: string) => {
    const { data } = await apiClient.patch<BackendOrder>(`/orders/${orderId}/assign-driver`, {
      driverId,
    });
    return data;
  },
  listDriverOrders: async (params?: { page?: number; limit?: number }) => {
    const { data } = await apiClient.get<{
      data: BackendOrder[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>("/driver/orders", { params: { limit: 50, ...params } });
    return data;
  },
  updateDeliveryStatus: async (
    orderId: string,
    status: Exclude<BackendDeliveryStatus, "ASSIGNED">,
    failureReason?: string,
  ) => {
    const { data } = await apiClient.patch<BackendOrder>(
      `/driver/orders/${orderId}/delivery-status`,
      { status, ...(failureReason ? { failureReason } : {}) },
    );
    return data;
  },
};

export const usersApi = {
  list: async (params?: { page?: number; limit?: number; role?: BackendUserRole; search?: string }) => {
    const { data } = await apiClient.get<{
      data: BackendAuthProfile[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>("/users", { params: { limit: 100, ...params } });
    return data;
  },
  updateRole: async (id: string, role: BackendUserRole) => {
    const { data } = await apiClient.patch<BackendAuthProfile>(`/users/${id}/role`, { role });
    return data;
  },
  updateByAdmin: async (id: string, payload: { fullName?: string; phone?: string | null }) => {
    const { data } = await apiClient.patch<BackendAuthProfile>(`/users/${id}`, payload);
    return data;
  },
};

export const reviewsApi = {
  getStats: async (): Promise<BackendReviewStats> => {
    const { data } = await apiClient.get<BackendReviewStats>("/reviews/stats");
    return data;
  },
  createForOrder: async (orderId: string, rating: number, comment?: string) => {
    const { data } = await apiClient.post(`/orders/${orderId}/review`, {
      rating,
      comment: comment?.trim() || null,
    });
    return data;
  },
};

export const staffApi = {
  getAdminOverview: async () => {
    const { data } = await apiClient.get("/admin/dashboard/overview");
    return data;
  },
  getAccountantDashboard: async () => {
    const { data } = await apiClient.get("/accountant/dashboard");
    return data;
  },
  getAccountantOrders: async () => {
    const { data } = await apiClient.get("/accountant/orders");
    return data;
  },
};
