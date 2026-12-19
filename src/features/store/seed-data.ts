import { RoleAccessConfig } from "./types";

export const WEIGHTS = [
  "½ oz · نص أوقية · ~100g",
  "1 oz · أوقية · ~200g",
  "0.5 kg · نص كيلو",
  "1.0 kg · كيلو",
  "1.5 kg · كيلو ونص",
] as const;

export const DEFAULT_WEIGHT_PRICES = [3.5, 6.5, 15, 28, 40] as const;

export const DISTRICTS = [
  "Neukölln / Sonnenallee",
  "Kreuzberg",
  "Mitte",
  "Charlottenburg",
  "Prenzlauer Berg",
  "Friedrichshain",
] as const;

export const INITIAL_ROLE_ACCESS: RoleAccessConfig = {
  employee: {
    enabled: true,
    canProcessOrders: true,
    canAssignDrivers: true,
  },
  accountant: {
    enabled: true,
    canViewRevenue: true,
    canViewOrderLedger: true,
  },
  driver: {
    enabled: true,
  },
};
