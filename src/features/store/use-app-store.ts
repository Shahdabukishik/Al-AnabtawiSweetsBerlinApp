import { create } from "zustand";
import {
  FAKE_AUTH_USERS,
  INITIAL_ACCOUNTS,
  INITIAL_DRIVERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_ROLE_ACCESS,
} from "./seed-data";
import {
  AccountUser,
  CardLayout,
  Driver,
  Order,
  OrderItemSummary,
  PaymentMethod,
  Product,
  RoleAccessConfig,
  UserRole,
  UserSession,
} from "./types";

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
  roleAccess: RoleAccessConfig;
  cardLayout: CardLayout;
  products: Product[];
  orders: Order[];
  drivers: Driver[];

  signIn: (email: string, roleOverride?: UserRole) => void;
  switchRole: (role: UserRole) => void;
  signOut: () => void;
  updateAccountRole: (accountId: string, role: UserRole) => void;
  updateAccountInfo: (
    accountId: string,
    patch: { name?: string; email?: string; phone?: string },
  ) => void;
  updateEmployeeAccess: (patch: Partial<RoleAccessConfig["employee"]>) => void;
  updateAccountantAccess: (patch: Partial<RoleAccessConfig["accountant"]>) => void;
  setCardLayout: (layout: CardLayout) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  updateProductSizePrice: (productId: string, sizeIndex: number, price: number) => void;
  placeOrder: (input: PlaceOrderInput) => string;
  processOrderWithDriver: (orderId: string, driverId: string) => void;
  markOrderDelivered: (orderId: string) => void;
  submitOrderFeedback: (orderId: string, rating: number, feedbackText: string) => void;
};

export function getBestDriverForDistrict(drivers: Driver[], district: string): Driver | undefined {
  const matching = drivers.filter((d) => d.bestDistricts.includes(district));
  const pool = matching.length > 0 ? matching : drivers;
  return [...pool].sort((a, b) => b.rating - a.rating)[0];
}

export const useAppStore = create<AppStore>((set, get) => ({
  session: null,
  accounts: INITIAL_ACCOUNTS,
  roleAccess: INITIAL_ROLE_ACCESS,
  cardLayout: "grid",
  products: INITIAL_PRODUCTS,
  orders: INITIAL_ORDERS,
  drivers: INITIAL_DRIVERS,

  signIn: (email, roleOverride) => {
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    const existing = get().accounts.find((a) => a.email.toLowerCase() === clean);
    const matched = FAKE_AUTH_USERS.find((u) => u.email.toLowerCase() === clean);
    const role: UserRole = roleOverride ?? existing?.role ?? matched?.role ?? "client";
    const name = existing?.name ?? matched?.name ?? email.trim().split("@")[0] ?? "Guest";
    const driverId =
      role === "driver" ? (existing?.driverId ?? matched?.driverId ?? "drv-1") : undefined;

    if (!existing) {
      const newAccount: AccountUser = {
        id: `acc-${Date.now()}`,
        name,
        email: email.trim(),
        phone: "+49 170 0000 0000",
        role,
        driverId,
      };
      set((state) => ({
        accounts: [newAccount, ...state.accounts],
        session: { email: email.trim(), name, role, driverId },
      }));
      return;
    }

    set({ session: { email: existing.email, name, role, driverId } });
  },

  updateAccountRole: (accountId, role) =>
    set((state) => {
      const target = state.accounts.find((a) => a.id === accountId);
      const driverId = role === "driver" ? (target?.driverId ?? "drv-1") : undefined;
      const nextAccounts = state.accounts.map((a) =>
        a.id === accountId ? { ...a, role, driverId } : a,
      );
      const isCurrentUser =
        target && state.session?.email.toLowerCase() === target.email.toLowerCase();
      return {
        accounts: nextAccounts,
        session:
          isCurrentUser && state.session
            ? { ...state.session, role, driverId }
            : state.session,
      };
    }),

  updateAccountInfo: (accountId, patch) =>
    set((state) => {
      const target = state.accounts.find((a) => a.id === accountId);
      const nextAccounts = state.accounts.map((a) =>
        a.id === accountId
          ? {
              ...a,
              name: patch.name?.trim() || a.name,
              email: patch.email?.trim() || a.email,
              phone: patch.phone?.trim() || a.phone,
            }
          : a,
      );
      const isCurrentUser =
        target && state.session?.email.toLowerCase() === target.email.toLowerCase();
      return {
        accounts: nextAccounts,
        session:
          isCurrentUser && state.session
            ? {
                ...state.session,
                name: patch.name?.trim() || state.session.name,
                email: patch.email?.trim() || state.session.email,
              }
            : state.session,
      };
    }),

  switchRole: (role) =>
    set((state) => {
      if (!state.session) return state;
      return {
        session: {
          ...state.session,
          role,
          driverId: role === "driver" ? (state.session.driverId ?? "drv-1") : undefined,
        },
      };
    }),

  signOut: () => set({ session: null }),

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
        nextPrices[sizeIndex] = Number.isFinite(price) && price >= 0 ? price : (nextPrices[sizeIndex] ?? 0);
        return { ...p, pricesBySize: nextPrices };
      }),
    })),

  placeOrder: (input) => {
    const orderId = `ANB-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const session = get().session;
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
      status: "not_processed",
      createdAt: "Just now",
    };
    set((state) => ({ orders: [newOrder, ...state.orders] }));
    return orderId;
  },

  processOrderWithDriver: (orderId, driverId) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status: "assigned_to_driver", assignedDriverId: driverId } : o,
      ),
    })),

  markOrderDelivered: (orderId) =>
    set((state) => ({
      orders: state.orders.map((o) => (o.id === orderId ? { ...o, status: "delivered" } : o)),
    })),

  submitOrderFeedback: (orderId, rating, feedbackText) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, rating, feedbackText: feedbackText.trim() } : o,
      ),
    })),
}));
