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

  const roles: { id: UserRole; label: string; icon: React.ComponentType<{ className?: string }> }[] =
    [
      { id: "super_admin", label: "Super Admin (A-Z)", icon: ShieldCheck },
      { id: "sub_admin_1", label: "Sub-Admin 1 (Kitchen)", icon: UserCheck },
      { id: "sub_admin_2", label: "Sub-Admin 2 (Logistics)", icon: ShieldAlert },
    ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#080D18]/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        {/* Left: Hamburger + Page Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white sm:text-lg">{currentTitle}</h1>
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Govira Catering Live
              </span>
            </div>
            <p className="text-xs text-slate-400">{roleConfig.designation}</p>
          </div>
        </div>

        {/* Center/Right: Role Switcher + Amazon Cart + Quick Order */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Interactive RBAC Role Switcher */}
          <div className="flex items-center rounded-xl border border-slate-800 bg-[#0D1526] p-1">
            {roles.map((r) => {
              const Icon = r.icon;
              const selected = activeRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setActiveRole(r.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    selected
                      ? r.id === "super_admin"
                        ? "bg-teal-500 text-slate-950 shadow-sm"
                        : r.id === "sub_admin_1"
                          ? "bg-amber-500 text-slate-950 shadow-sm"
                          : "bg-sky-500 text-slate-950 shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{r.label}</span>
                  <span className="sm:hidden">
                    {r.id === "super_admin" ? "Owner" : r.id === "sub_admin_1" ? "Sub-1" : "Sub-2"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Amazon-Style Catering Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-teal-500/60 hover:bg-slate-800"
          >
            <div className="relative">
              <ShoppingCart className="h-4 w-4 text-teal-400" />
              {cartPackages.length > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {cartPackages.length}
                </span>
              )}
            </div>
            <div className="text-left leading-tight">
              <div className="text-[11px] text-slate-400">
                Cart • {totalCartPlates} Plates
              </div>
              <div className="font-bold text-teal-300">
                {roleConfig.canViewRevenue
                  ? formatINR(pricingBreakdown.grandTotal)
                  : "Proceed Order"}
              </div>
            </div>
          </button>

          {/* Build New Catering Order CTA */}
          <button
            onClick={() => setActiveSection("order-builder")}
            className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-teal-500/20 transition hover:brightness-110 sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            New Event Order
          </button>
        </div>
      </div>
    </header>
  );
}
