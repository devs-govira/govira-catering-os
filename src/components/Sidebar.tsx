"use client";

import React, { useEffect } from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  ChefHat,
  ClipboardList,
  Layers,
  LayoutGrid,
  Lock,
  Package,
  ReceiptIndianRupee,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react";
import { useCatering } from "@/context/CateringContext";
import { NAV_GROUPS, ROLE_CONFIGS } from "@/lib/rbac";
import { NavSectionId } from "@/types/catering";

const ICON_MAP: Record<NavSectionId, React.ComponentType<{ className?: string }>> = {
  overview: LayoutGrid,
  "order-builder": ShoppingCart,
  kitchens: Store,
  counters: Layers,
  menus: UtensilsCrossed,
  inventory: Package,
  purchases: ShoppingBag,
  suppliers: Truck,
  transfers: ArrowLeftRight,
  sales: ReceiptIndianRupee,
  cash: Wallet,
  transport: ClipboardList,
  staff: Users,
  reports: BarChart3,
  intelligence: Sparkles,
  settings: Settings,
};

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const { activeRole, activeSection, setActiveSection, cartPackages } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onClose]);

  const handleSelect = (id: NavSectionId, allowed: boolean) => {
    if (!allowed) return;
    setActiveSection(id);
    onClose();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Primary Sidebar Navigation"
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-[264px] shrink-0 flex-col border-r border-slate-800 bg-[#0B1220] text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Block */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 shadow-lg shadow-teal-500/20">
              <Building2 className="h-5 w-5 text-white" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0B1220] bg-rose-500" />
            </div>
            <div>
              <div className="flex items-center gap-1 text-[15px] font-bold leading-none tracking-tight">
                <span className="text-white">GOVIRA</span>
                <span className="text-teal-400">CATERINGOS</span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-slate-400">
                Intelligent Catering Ops
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="sidebar-scroll flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {group.title}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = ICON_MAP[item.id];
                  const allowed = roleConfig.allowedSections.includes(item.id);
                  const isActive = activeSection === item.id;

                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => handleSelect(item.id, allowed)}
                      disabled={!allowed}
                      title={
                        allowed
                          ? item.label
                          : "Restricted: Only accessible to authorized roles"
                      }
                      aria-current={isActive ? "page" : undefined}
                      className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium transition-all ${
                        isActive
                          ? "border border-teal-500/40 bg-teal-500/15 text-teal-300 shadow-sm"
                          : allowed
                            ? "border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white"
                            : "cursor-not-allowed border border-transparent text-slate-600 opacity-55"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`h-[18px] w-[18px] transition-colors ${
                            isActive
                              ? "text-teal-400"
                              : allowed
                                ? "text-slate-400 group-hover:text-slate-200"
                                : "text-slate-600"
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>

                      {item.badge && allowed && (
                        <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm">
                          {item.badge}
                        </span>
                      )}

                      {item.id === "order-builder" && cartPackages.length > 0 && !item.badge && (
                        <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[10px] font-semibold text-teal-300">
                          {cartPackages.length}
                        </span>
                      )}

                      {!allowed && <Lock className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Active Role Card */}
        <div className="border-t border-slate-800/80 p-3">
          <div className="rounded-xl border border-slate-800 bg-[#101A2E] p-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/15 text-teal-400">
                <ChefHat className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-white">
                  {roleConfig.personName}
                </div>
                <div className="truncate text-[11px] text-slate-400">
                  {roleConfig.shortLabel}
                </div>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px]">
              <span
                className={`rounded-md border px-1.5 py-0.5 font-semibold ${roleConfig.sidebarBadgeColor}`}
              >
                {roleConfig.canViewRevenue ? "Full Revenue A-Z" : "Ops View • Rev Hidden"}
              </span>
              <a
                href="https://govira.tech/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-teal-400"
              >
                govira.tech
              </a>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
