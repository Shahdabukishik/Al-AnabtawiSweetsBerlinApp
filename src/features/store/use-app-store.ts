import { Linking } from "react-native";
import { create } from "zustand";
import {
  authApi,
  cartApi,
  catalogApi,
  completeOAuthFromUrl,
  ordersApi,
  reviewsApi,
  usersApi,
  type BackendReviewStats,
} from "@/services/api/endpoints";
import { getApiErrorMessage } from "@/services/api/errors";
import {
  compareProductsByNameAndDescription,
  mapBackendAccount,
  mapBackendOrder,
  mapBackendProduct,
  mapBackendRole,
  mapFrontendRole,
  mapSyrupToBackend,
} from "@/services/api/mappers";
import { INITIAL_ROLE_ACCESS } from "./seed-data";
import {
  AccountUser,
  CardLayout,
  CategoryItem,
  DeliveryStage,
  Driver,
  Order,
  OrderItemSummary,
  OrderStatus,
  PaymentMethod,
  Product,
  RoleAccessConfig,
  SavedPlate,
  UserRole,
  UserSession,
} from "./types";

type CheckoutBackendInput = {
  customerName: string;
  phone: string;
  district: string;
  villageDescription: string;
  paymentMethod: PaymentMethod;
  items: {
    productId: string;
    variantId: string;
    quantity: number;
    syrup: string;
  }[];
};

type PlaceOrderInput = {
  customerName: string;
  phone: string;
  district: string;
  villageDescription: string;
  paymentMethod: PaymentMethod;
  items: OrderItemSummary[];
  total: number;
};

type AppStore = {
  session: UserSession | null;
  accounts: AccountUser[];
  categories: CategoryItem[];
  roleAccess: RoleAccessConfig;
  cardLayout: CardLayout;
  products: Product[];
  orders: Order[];
  drivers: Driver[];
  savedPlates: SavedPlate[];
  apiStatus: "idle" | "loading" | "connected" | "offline";
  apiError: string | null;
  reviewStats: BackendReviewStats | null;

  bootstrapBackend: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  signInWithBackend: (email: string, password: string) => Promise<UserRole>;
  signInWithGoogleBackend: () => Promise<{
    cancelled: boolean;
    redirected: boolean;
    role?: UserRole;
  }>;
  completeGoogleAuthFromUrl: (url: string) => Promise<UserRole | null>;
  signUpWithBackend: (
    email: string,
    password: string,
    fullName?: string,
  ) => Promise<{ needsEmailConfirmation: boolean; role?: UserRole }>;
  submitCheckoutToBackend: (input: CheckoutBackendInput) => Promise<Order>;
  submitReviewToBackend: (orderId: string, rating: number, comment: string) => Promise<void>;

  signOut: () => void;
  updateAccountRole: (accountId: string, role: UserRole) => Promise<void> | void;
  updateAccountInfo: (
    accountId: string,
    patch: { name?: string; email?: string; phone?: string },
  ) => Promise<void> | void;
  updateEmployeeAccess: (patch: Partial<RoleAccessConfig["employee"]>) => void;
  updateAccountantAccess: (patch: Partial<RoleAccessConfig["accountant"]>) => void;
  setCardLayout: (layout: CardLayout) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  updateProductSizePrice: (productId: string, sizeIndex: number, price: number) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  moveProductInCategory: (productId: string, direction: "up" | "down") => void;
  placeOrder: (input: PlaceOrderInput) => string;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  processOrderWithDriver: (orderId: string, driverId: string) => void;
  unassignOrderDriver: (orderId: string) => void;
  advanceDriverStage: (orderId: string, stage: DeliveryStage, failureReason?: string) => void;
  markOrderDelivered: (orderId: string) => void;
  requestOrderReship: (orderId: string, reason: string) => string;
  submitOrderFeedback: (orderId: string, rating: number, feedbackText: string) => void;
  saveCustomPlate: (plate: Omit<SavedPlate, "id">) => void;
  deleteSavedPlate: (plateId: string) => void;
};

export function getBestDriverForDistrict(drivers: Driver[], district: string): Driver | undefined {
  const matching = drivers.filter((d) => d.bestDistricts.includes(district));
  const pool = matching.length > 0 ? matching : drivers;
  return [...pool].sort((a, b) => b.rating - a.rating)[0];
}

function accountsToDrivers(accounts: AccountUser[]): Driver[] {
  return accounts
    .filter((a) => a.role === "driver")
    .map((a) => ({
      id: a.id,
      name: a.name,
      phone: a.phone || "—",
      bestDistricts: [],
      vehicle: "Delivery Vehicle",
      rating: 5,
    }));
}

let authListenerAttached = false;
let linkingListenerAttached = false;

export const useAppStore = create<AppStore>((set, get) => ({
  session: null,
  accounts: [],
  categories: [],
  roleAccess: INITIAL_ROLE_ACCESS,
  cardLayout: "grid",
  products: [],
  orders: [],
  drivers: [],
  savedPlates: [],
  apiStatus: "idle",
  apiError: null,
  reviewStats: null,

  bootstrapBackend: async () => {
    set({ apiStatus: "loading", apiError: null });
    try {
      await get().refreshCatalog();
      try {
        const stats = await reviewsApi.getStats();
        set({ reviewStats: stats });
      } catch {
        // Non-critical stats endpoint
      }
      const syncAuthenticatedSession = async (fallbackEmail?: string | null) => {
        const profile = await authApi.syncProfile();
        const role = mapBackendRole(profile.role);
        set({
          apiStatus: "connected",
          apiError: null,
          session: {
            id: profile.id,
            email: profile.email ?? fallbackEmail ?? "",
            name: profile.fullName || fallbackEmail?.split("@")[0] || "User",
            phone: profile.phone,
            role,
            driverId: role === "driver" ? profile.id : undefined,
            isAuthenticated: true,
          },
        });
        await get().refreshOrders();
        if (role === "admin") {
          try {
            const usersRes = await usersApi.list();
            const mappedAccounts = usersRes.data.map(mapBackendAccount);
            set({ accounts: mappedAccounts, drivers: accountsToDrivers(mappedAccounts) });
          } catch {
            // Leave existing accounts list if forbidden or offline
          }
        }
        return role;
      };

      if (!authListenerAttached) {
        authListenerAttached = true;
        authApi.onAuthStateChange((event, nextSession) => {
          if (event === "SIGNED_IN" && nextSession && !get().session?.isAuthenticated) {
            void syncAuthenticatedSession(nextSession.user.email).catch((err) => {
              set({ apiError: getApiErrorMessage(err) });
            });
          } else if (event === "SIGNED_OUT" && get().session?.isAuthenticated) {
            set({ session: null });
          }
        });
      }

      if (!linkingListenerAttached) {
        linkingListenerAttached = true;
        Linking.addEventListener("url", ({ url }) => {
          void get()
            .completeGoogleAuthFromUrl(url)
            .catch((err) => set({ apiError: getApiErrorMessage(err) }));
        });
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          await get()
            .completeGoogleAuthFromUrl(initialUrl)
            .catch((err) => set({ apiError: getApiErrorMessage(err) }));
        }
      }

      const existingSession = await authApi.getSession();
      if (existingSession) {
        await syncAuthenticatedSession(existingSession.user.email);
      }
      set({ apiStatus: "connected", apiError: null });
    } catch (error) {
      set({ apiStatus: "offline", apiError: getApiErrorMessage(error) });
    }
  },

  refreshCatalog: async () => {
    const [categories, productPage, featured] = await Promise.all([
      catalogApi.listCategories(),
      catalogApi.listProducts({ limit: 100 }),
      catalogApi.getFeaturedProducts().catch(() => []),
    ]);
    const featuredIds = new Set(featured.map((f) => f.id));
    const fallbackShowHome = featuredIds.size === 0;
    const mappedProducts = productPage.data
      .map((p) => mapBackendProduct(p, featuredIds, fallbackShowHome))
      .sort(compareProductsByNameAndDescription);
    set({
      categories: [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
      products: mappedProducts,
    });
  },

  refreshOrders: async () => {
    const session = get().session;
    if (!session?.isAuthenticated) return;
    try {
      if (session.role === "admin" || session.role === "employee") {
        const res = await ordersApi.listStaffOrders();
        set({ orders: res.data.map(mapBackendOrder) });
        return;
      }
      if (session.role === "driver") {
        const res = await ordersApi.listDriverOrders();
        set({ orders: res.data.map(mapBackendOrder) });
        return;
      }
      const rows = await ordersApi.listMyOrders();
      set({ orders: rows.map(mapBackendOrder) });
    } catch (error) {
      set({ apiError: getApiErrorMessage(error) });
    }
  },

  signInWithBackend: async (email, password) => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      throw new Error("Please enter both email and password.");
    }
    const authResult = await authApi.signInWithPassword(cleanEmail, password);
    const profile = await authApi.syncProfile();
    const role = mapBackendRole(profile.role);
    set({
      apiStatus: "connected",
      apiError: null,
      session: {
        id: profile.id,
        email: profile.email ?? authResult.user.email ?? cleanEmail,
        name: profile.fullName || cleanEmail.split("@")[0] || "User",
        phone: profile.phone,
        role,
        driverId: role === "driver" ? profile.id : undefined,
        isAuthenticated: true,
      },
    });
    await get().refreshOrders();
    await get().refreshCatalog().catch(() => undefined);
    if (role === "admin") {
      usersApi
        .list()
        .then((res) => {
          const mappedAccounts = res.data.map(mapBackendAccount);
          set({ accounts: mappedAccounts, drivers: accountsToDrivers(mappedAccounts) });
        })
        .catch(() => undefined);
    }
    return role;
  },

  signInWithGoogleBackend: async () => {
    const result = await authApi.signInWithGoogle();
    if (result.redirected || result.cancelled || !result.session) {
      return { cancelled: result.cancelled, redirected: result.redirected };
    }
    const profile = await authApi.syncProfile();
    const role = mapBackendRole(profile.role);
    set({
      apiStatus: "connected",
      apiError: null,
      session: {
        id: profile.id,
        email: profile.email ?? result.session.user.email ?? "",
        name: profile.fullName || result.session.user.email?.split("@")[0] || "User",
        phone: profile.phone,
        role,
        driverId: role === "driver" ? profile.id : undefined,
        isAuthenticated: true,
      },
    });
    await get().refreshOrders();
    await get().refreshCatalog().catch(() => undefined);
    if (role === "admin") {
      usersApi
        .list()
        .then((res) => {
          const mappedAccounts = res.data.map(mapBackendAccount);
          set({ accounts: mappedAccounts, drivers: accountsToDrivers(mappedAccounts) });
        })
        .catch(() => undefined);
    }
    return { cancelled: false, redirected: false, role };
  },

  completeGoogleAuthFromUrl: async (url) => {
    const session = await completeOAuthFromUrl(url);
    if (!session) return null;
    const profile = await authApi.syncProfile();
    const role = mapBackendRole(profile.role);
    set({
      apiStatus: "connected",
      apiError: null,
      session: {
        id: profile.id,
        email: profile.email ?? session.user.email ?? "",
        name: profile.fullName || session.user.email?.split("@")[0] || "User",
        phone: profile.phone,
        role,
        driverId: role === "driver" ? profile.id : undefined,
        isAuthenticated: true,
      },
    });
    await get().refreshOrders();
    await get().refreshCatalog().catch(() => undefined);
    if (role === "admin") {
      usersApi
        .list()
        .then((res) => {
          const mappedAccounts = res.data.map(mapBackendAccount);
          set({ accounts: mappedAccounts, drivers: accountsToDrivers(mappedAccounts) });
        })
        .catch(() => undefined);
    }
    return role;
  },

  signUpWithBackend: async (email, password, fullName) => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      throw new Error("Please enter both email and password.");
    }
    const authResult = await authApi.signUpWithPassword(cleanEmail, password, fullName);
    if (!authResult.session) {
      return { needsEmailConfirmation: true };
    }
    const profile = await authApi.syncProfile();
    const role = mapBackendRole(profile.role);
    set({
      apiStatus: "connected",
      apiError: null,
      session: {
        id: profile.id,
        email: profile.email ?? authResult.user?.email ?? cleanEmail,
        name: profile.fullName || fullName || cleanEmail.split("@")[0] || "User",
        phone: profile.phone,
        role,
        driverId: role === "driver" ? profile.id : undefined,
        isAuthenticated: true,
      },
    });
    await get().refreshOrders();
    return { needsEmailConfirmation: false, role };
  },

  submitCheckoutToBackend: async (input) => {
    const session = get().session;
    const isAuthenticated = Boolean(session?.isAuthenticated);
    if (isAuthenticated) {
      await cartApi.clear().catch(() => undefined);
      for (const item of input.items) {
        await cartApi.addItem({
          productVariantId: item.variantId,
          quantity: item.quantity,
          syrupPreference: mapSyrupToBackend(item.syrup),
        });
      }
    }
    const created = await ordersApi.checkout({
      customerName: input.customerName.trim() || session?.name || "Berlin Guest",
      customerPhone: input.phone.trim() || session?.phone || "+49 170 0000 0000",
      orderType: "DELIVERY",
      paymentMethod: input.paymentMethod === "card" ? "CARD" : "CASH",
      address: {
        addressLine: input.villageDescription.trim() || `${input.district}, Berlin`,
        city: input.district || "Berlin",
        additionalDetails: input.villageDescription.trim() || undefined,
      },
      ...(!isAuthenticated
        ? {
            items: input.items.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              quantity: item.quantity,
            })),
          }
        : {}),
    });
    const mapped = mapBackendOrder(created);
    set((state) => ({ orders: [mapped, ...state.orders] }));
    return mapped;
  },

  submitReviewToBackend: async (orderId, rating, comment) => {
    await reviewsApi.createForOrder(orderId, rating, comment);
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, rating, feedbackText: comment.trim() } : o,
      ),
    }));
    reviewsApi
      .getStats()
      .then((stats) => set({ reviewStats: stats }))
      .catch(() => undefined);
  },

  signOut: () => {
    if (get().session?.isAuthenticated) {
      void authApi.signOut().catch(() => undefined);
    }
    set({ session: null, orders: [], accounts: [], drivers: [] });
  },

  updateAccountRole: async (accountId, role) => {
    const prev = get().accounts;
    const target = prev.find((a) => a.id === accountId);
    if (!target) return;
    if (get().session?.role === "admin" && get().session?.isAuthenticated) {
      try {
        const updated = await usersApi.updateRole(accountId, mapFrontendRole(role));
        const mapped = mapBackendAccount(updated);
        set((state) => {
          const nextAccounts = state.accounts.map((a) => (a.id === accountId ? mapped : a));
          const nextDrivers: Driver[] = nextAccounts
            .filter((a) => a.role === "driver")
            .map((a) => ({
              id: a.id,
              name: a.name,
              phone: a.phone || "—",
              bestDistricts: [],
              vehicle: "Delivery Vehicle",
              rating: 5,
            }));
          return { accounts: nextAccounts, drivers: nextDrivers };
        });
      } catch (error) {
        set({ apiError: getApiErrorMessage(error) });
        throw error;
      }
      return;
    }
    set((state) => ({
      accounts: state.accounts.map((a) => (a.id === accountId ? { ...a, role } : a)),
    }));
  },

  updateAccountInfo: async (accountId, patch) => {
    if (get().session?.role === "admin" && get().session?.isAuthenticated) {
      try {
        const updated = await usersApi.updateByAdmin(accountId, {
          ...(patch.name !== undefined ? { fullName: patch.name.trim() } : {}),
          ...(patch.phone !== undefined ? { phone: patch.phone.trim() || null } : {}),
        });
        const mapped = mapBackendAccount(updated);
        set((state) => ({
          accounts: state.accounts.map((a) => (a.id === accountId ? mapped : a)),
          session:
            state.session?.id === accountId
              ? {
                  ...state.session,
                  name: mapped.name,
                  phone: mapped.phone,
                }
              : state.session,
        }));
      } catch (error) {
        set({ apiError: getApiErrorMessage(error) });
        throw error;
      }
      return;
    }
    set((state) => ({
      accounts: state.accounts.map((a) =>
        a.id === accountId
          ? {
              ...a,
              name: patch.name?.trim() || a.name,
              email: patch.email?.trim() || a.email,
              phone: patch.phone?.trim() || a.phone,
            }
          : a,
      ),
    }));
  },

  updateEmployeeAccess: (patch) =>
    set((state) => ({
      roleAccess: {
        ...state.roleAccess,
        employee: { ...state.roleAccess.employee, ...patch },
      },
    })),

  updateAccountantAccess: (patch) =>
    set((state) => ({
      roleAccess: {
        ...state.roleAccess,
        accountant: { ...state.roleAccess.accountant, ...patch },
      },
    })),

  setCardLayout: (cardLayout) => set({ cardLayout }),

  updateProduct: (productId, patch) =>
    set((state) => ({
      products: state.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
    })),

  updateProductSizePrice: (productId, sizeIndex, price) =>
    set((state) => ({
      products: state.products.map((p) => {
        if (p.id !== productId) return p;
        const nextPrices = [...p.pricesBySize];
        nextPrices[sizeIndex] =
          Number.isFinite(price) && price >= 0 ? price : (nextPrices[sizeIndex] ?? 0);
        return { ...p, pricesBySize: nextPrices };
      }),
    })),

  addProduct: (product) =>
    set((state) => ({
      products: [...state.products, product],
    })),

  deleteProduct: (productId) =>
    set((state) => ({
      products: state.products.filter((p) => p.id !== productId),
    })),

  moveProductInCategory: (productId, direction) =>
    set((state) => {
      const target = state.products.find((p) => p.id === productId);
      if (!target) return state;
      const sameCategoryIndices = state.products
        .map((p, idx) => (p.category === target.category ? idx : -1))
        .filter((idx) => idx !== -1);
      const currentGlobalIdx = state.products.findIndex((p) => p.id === productId);
      const posInCat = sameCategoryIndices.indexOf(currentGlobalIdx);
      const swapPosInCat = direction === "up" ? posInCat - 1 : posInCat + 1;
      if (swapPosInCat < 0 || swapPosInCat >= sameCategoryIndices.length) return state;
      const swapGlobalIdx = sameCategoryIndices[swapPosInCat]!;
      const next = [...state.products];
      const temp = next[currentGlobalIdx]!;
      next[currentGlobalIdx] = next[swapGlobalIdx]!;
      next[swapGlobalIdx] = temp;
      return { products: next };
    }),

  placeOrder: (input) => {
    const orderId = `ANB-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const session = get().session;
    const now = Date.now();
    const newOrder: Order = {
      id: orderId,
      customerEmail: session?.email,
      customerName: input.customerName.trim() || session?.name || "Berlin Guest",
      phone: input.phone.trim() || "+49 170 0000 0000",
      district: input.district,
      villageDescription: input.villageDescription.trim() || "Standard street delivery",
      paymentMethod: input.paymentMethod,
      items: input.items,
      total: input.total,
      status: "placed",
      createdAt: "Just now",
      createdAtMs: now,
    };
    set((state) => ({ orders: [newOrder, ...state.orders] }));
    return orderId;
  },

  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    })),

  processOrderWithDriver: (orderId, driverId) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: "preparing", deliveryStage: "assigned", assignedDriverId: driverId }
          : o,
      ),
    })),

  unassignOrderDriver: (orderId) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: "placed", assignedDriverId: undefined, deliveryStage: undefined }
          : o,
      ),
    })),

  advanceDriverStage: (orderId, stage, failureReason) =>
    set((state) => ({
      orders: state.orders.map((o) => {
        if (o.id !== orderId) return o;
        const nextStatus: OrderStatus =
          stage === "delivered"
            ? "delivered"
            : stage === "failed"
              ? "failed_delivery"
              : stage === "on_the_way"
                ? "out_for_delivery"
                : "preparing";
        return {
          ...o,
          deliveryStage: stage,
          status: nextStatus,
          failureReason: stage === "failed" ? failureReason : undefined,
        };
      }),
    })),

  markOrderDelivered: (orderId) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status: "delivered", deliveryStage: "delivered" } : o,
      ),
    })),

  requestOrderReship: (orderId, reason) => {
    const original = get().orders.find((o) => o.id === orderId);
    const reshipId = `ANB-RESHIP-${Math.floor(1000 + Math.random() * 8900)}`;
    if (!original) return reshipId;
    const replacementOrder: Order = {
      ...original,
      id: reshipId,
      originalOrderId: original.id,
      reshipReason: reason.trim(),
      total: 0,
      status: "placed",
      deliveryStage: undefined,
      assignedDriverId: undefined,
      rating: undefined,
      feedbackText: undefined,
      createdAt: "Reshipment · Just now",
      createdAtMs: Date.now(),
    };
    set((state) => ({
      orders: [
        replacementOrder,
        ...state.orders.map((o) =>
          o.id === orderId ? { ...o, reshipRequested: true, reshipReason: reason.trim() } : o,
        ),
      ],
    }));
    return reshipId;
  },

  submitOrderFeedback: (orderId, rating, feedbackText) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, rating, feedbackText: feedbackText.trim() } : o,
      ),
    })),

  saveCustomPlate: (plate) =>
    set((state) => ({
      savedPlates: [{ ...plate, id: `saved-plate-${Date.now()}` }, ...state.savedPlates],
    })),

  deleteSavedPlate: (plateId) =>
    set((state) => ({
      savedPlates: state.savedPlates.filter((p) => p.id !== plateId),
    })),
}));
