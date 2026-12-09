"use client";

import React from "react";
import {
  Menu,
  Plus,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  UserCheck,
} from "lucide-react";
import { useCatering } from "@/context/CateringContext";
import { formatINR, NAV_GROUPS, ROLE_CONFIGS } from "@/lib/rbac";
import { UserRole } from "@/types/catering";

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const {
    activeRole,
    setActiveRole,
    activeSection,
    setActiveSection,
    cartPackages,
    totalCartPlates,
    pricingBreakdown,
    setIsCartOpen,
  } = useCatering();

  const roleConfig = ROLE_CONFIGS[activeRole];
  const currentTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeSection)?.label ||
    "Overview";

  const roles: {
    id: UserRole;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "super_admin", label: "Super Admin (A-Z)", mobileLabel: "Owner (A-Z)", icon: ShieldCheck },
    { id: "sub_admin_1", label: "Sub-Admin 1 (Kitchen)", mobileLabel: "Sub-1 Kitchen", icon: UserCheck },
    { id: "sub_admin_2", label: "Sub-Admin 2 (Logistics)", mobileLabel: "Sub-2 Fleet", icon: ShieldAlert },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="flex flex-col gap-2 px-3 py-2.5 sm:px-4 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:px-6 lg:py-3">
        {/* Top Row: Menu + Page Title + Compact Mobile Cart/Order Actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-bold text-slate-900 sm:text-lg">
                  {currentTitle}
                </h1>
                <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  Govira Catering Live
                </span>
              </div>
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {roleConfig.designation}
              </p>
            </div>
          </div>

          {/* Mobile quick Cart + New Order */}
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open catering cart (${cartPackages.length} packages, ${totalCartPlates} plates)`}
              className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:border-teal-500"
            >
              <ShoppingCart className="h-4 w-4 text-teal-600" />
              <span className="font-bold text-teal-700">
                {roleConfig.canViewFinancialTotals
                  ? formatINR(pricingBreakdown.grandTotal)
                  : `${totalCartPlates} pl`}
              </span>
              {cartPackages.length > 0 && (
                <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {cartPackages.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("order-builder")}
              aria-label="Create new event order"
              className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-2.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">Order</span>
            </button>
          </div>
        </div>

        {/* Right / Mobile Second Row: Role Switcher + Desktop Cart & CTA */}
        <div className="flex items-center justify-between gap-2.5">
          {/* Interactive Demo RBAC Role Switcher */}
          <div
            role="group"
            aria-label="Demo role switcher"
            className="flex w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100 p-1 lg:w-auto"
          >
            {roles.map((r) => {
              const Icon = r.icon;
              const selected = activeRole === r.id;
              return (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => setActiveRole(r.id)}
                  aria-pressed={selected}
                  className={`flex flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all sm:text-xs lg:flex-initial ${
                    selected
                      ? r.id === "super_admin"
                        ? "bg-teal-600 text-white shadow-sm"
                        : r.id === "sub_admin_1"
                          ? "bg-amber-500 text-white shadow-sm"
                          : "bg-sky-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden md:inline">{r.label}</span>
                  <span className="md:hidden">{r.mobileLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop Cart Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open catering cart (${cartPackages.length} packages, ${totalCartPlates} plates)`}
            className="relative hidden items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:border-teal-500 hover:bg-teal-50/40 lg:flex"
          >
            <div className="relative">
              <ShoppingCart className="h-4 w-4 text-teal-600" />
              {cartPackages.length > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {cartPackages.length}
                </span>
              )}
            </div>
            <div className="text-left leading-tight">
              <div className="text-[11px] text-slate-500">
                Cart • {totalCartPlates} Plates
              </div>
              <div className="font-bold text-teal-700">
                {roleConfig.canViewFinancialTotals
                  ? formatINR(pricingBreakdown.grandTotal)
                  : "Proceed Order"}
              </div>
            </div>
          </button>

          {/* Desktop New Event Order CTA */}
          <button
            type="button"
            onClick={() => setActiveSection("order-builder")}
            className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 lg:inline-flex"
          >
            <Plus className="h-4 w-4" />
            New Event Order
          </button>
        </div>
      </div>
    </header>
  );
}
