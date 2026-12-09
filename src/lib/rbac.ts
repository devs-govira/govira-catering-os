import type { NavSectionId, UserRole } from "../types/catering";

export interface RoleConfig {
  id: UserRole;
  label: string;
  shortLabel: string;
  personName: string;
  designation: string;
  badgeColor: string;
  sidebarBadgeColor: string;
  description: string;
  canViewRevenue: boolean;
  canViewProfitMargins: boolean;
  canViewFinancialTotals: boolean;
  canEditPricing: boolean;
  canApprovePurchases: boolean;
  allowedSections: NavSectionId[];
}

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  super_admin: {
    id: "super_admin",
    label: "Super Admin (Owner)",
    shortLabel: "Super Admin",
    personName: "Nandakumar Reddy",
    designation: "Founder & Managing Director — A-to-Z Full Access",
    badgeColor: "bg-teal-50 text-teal-700 border-teal-200",
    sidebarBadgeColor: "bg-teal-500/15 text-teal-300 border-teal-500/40",
    description:
      "Full A-to-Z visibility: Gross Revenue, Net Profit Margins, Cash Settlements, Owner Intelligence, Procurement Spend, Fleet, Crew & Full Edit Controls.",
    canViewRevenue: true,
    canViewProfitMargins: true,
    canViewFinancialTotals: true,
    canEditPricing: true,
    canApprovePurchases: true,
    allowedSections: [
      "overview",
      "order-builder",
      "kitchens",
      "counters",
      "menus",
      "inventory",
      "purchases",
      "suppliers",
      "transfers",
      "sales",
      "cash",
      "transport",
      "staff",
      "reports",
      "intelligence",
      "settings",
    ],
  },
  sub_admin_1: {
    id: "sub_admin_1",
    label: "Sub-Admin 1 (Kitchen & Stock)",
    shortLabel: "Sub-Admin 1",
    personName: "Chef Raghavendra Rao",
    designation: "Executive Kitchen & Inventory Head",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    sidebarBadgeColor: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    description:
      "Manages Menus (Basic/Starter/Premium/Custom), Central Kitchens, Service Counters, Vessels & Stock, Procurement & Suppliers. Company Revenue & P&L hidden.",
    canViewRevenue: false,
    canViewProfitMargins: false,
    canViewFinancialTotals: false,
    canEditPricing: false,
    canApprovePurchases: true,
    allowedSections: [
      "overview",
      "order-builder",
      "kitchens",
      "counters",
      "menus",
      "inventory",
      "purchases",
      "suppliers",
      "transfers",
      "reports",
    ],
  },
  sub_admin_2: {
    id: "sub_admin_2",
    label: "Sub-Admin 2 (Logistics & Crew)",
    shortLabel: "Sub-Admin 2",
    personName: "Karthikeya Varma",
    designation: "Event Dispatch, Transport & Crew Lead",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-200",
    sidebarBadgeColor: "bg-sky-500/15 text-sky-300 border-sky-500/40",
    description:
      "Manages Event Dispatch, Transport Fleet, People Involved (Chefs/Servers/Drivers), Vessel Transfers & Service Counters. Revenue, Cash & Vendor Costs hidden.",
    canViewRevenue: false,
    canViewProfitMargins: false,
    canViewFinancialTotals: false,
    canEditPricing: false,
    canApprovePurchases: false,
    allowedSections: [
      "overview",
      "order-builder",
      "counters",
      "inventory",
      "transfers",
      "transport",
      "staff",
      "reports",
    ],
  },
};

export interface NavGroup {
  title: string;
  items: {
    id: NavSectionId;
    label: string;
    badge?: string;
  }[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "OPERATIONS",
    items: [
      { id: "overview", label: "Overview" },
      { id: "order-builder", label: "Order Builder & Cart", badge: "LIVE" },
      { id: "kitchens", label: "Kitchens & Venues" },
      { id: "counters", label: "Service Counters" },
    ],
  },
  {
    title: "CATALOGUE & STOCK",
    items: [
      { id: "menus", label: "Menus & Packages" },
      { id: "inventory", label: "Vessels & Inventory" },
      { id: "purchases", label: "Purchases" },
      { id: "suppliers", label: "Suppliers" },
      { id: "transfers", label: "Stock Transfers" },
    ],
  },
  {
    title: "BILLING & ACCOUNTABILITY",
    items: [
      { id: "sales", label: "Orders & Revenue" },
      { id: "cash", label: "Cash Management" },
      { id: "transport", label: "Transport & Shifts" },
      { id: "staff", label: "Staff & Crew" },
    ],
  },
  {
    title: "INSIGHTS & ADMIN",
    items: [
      { id: "reports", label: "Reports & Analytics" },
      { id: "intelligence", label: "Owner Intelligence" },
      { id: "settings", label: "Settings" },
    ],
  },
];

export function isValidUserRole(value: unknown): value is UserRole {
  return value === "super_admin" || value === "sub_admin_1" || value === "sub_admin_2";
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
