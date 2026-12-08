"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  ChefHat,
  Clock,
  IndianRupee,
  Lock,
  Package,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
  Utensils,
} from "lucide-react";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";

export function OverviewView() {
  const {
    activeRole,
    orders,
    vessels,
    vehicles,
    staff,
    kitchens,
    purchases,
    transfers,
    setActiveSection,
    setIsCartOpen,
  } = useCatering();

  const roleConfig = ROLE_CONFIGS[activeRole];

  const totalRevenue = orders.reduce((s, o) => s + o.grandTotal, 0);
  const totalCollected = orders.reduce((s, o) => s + o.amountPaid, 0);
  const totalProfit = orders.reduce((s, o) => s + o.estimatedProfit, 0);
  const totalPlatesBooked = orders.reduce((s, o) => s + o.totalPlates, 0);
  const avgMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

  const lowStockItems = vessels.filter(
    (v) => v.totalStock - v.inUseAtEvents - v.damagedOrRepair <= v.reorderPoint
  );
  const vesselsOutAtEvents = vessels.reduce((s, v) => s + v.inUseAtEvents, 0);
  const activeCrewCount = staff.filter((s) => s.status !== "Off Shift").length;
  const readyVehicles = vehicles.filter((v) => v.status === "Ready at Hub").length;
  const pendingPOs = purchases.filter((p) => p.status === "Pending Approval").length;

  // Monthly revenue chart data for Super Admin
  const monthlySeries = [
    { month: "Jul", rev: 1850000, profit: 690000, plates: 3400 },
    { month: "Aug", rev: 2120000, profit: 810000, plates: 4100 },
    { month: "Sep", rev: 2490000, profit: 965000, plates: 4850 },
    { month: "Oct", rev: 3180000, profit: 1270000, plates: 6100 },
    { month: "Nov", rev: 3640000, profit: 1490000, plates: 7200 },
    { month: "Dec", rev: totalRevenue + 2800000, profit: totalProfit + 1120000, plates: totalPlatesBooked + 5400 },
  ];
  const maxMonthlyRev = Math.max(...monthlySeries.map((m) => m.rev));

  // Tier mix
  const tierCounts = {
    Basic: orders.filter((o) => o.packages.some((p) => p.tier === "Basic")).length,
    Starter: orders.filter((o) => o.packages.some((p) => p.tier === "Starter")).length,
    Premium: orders.filter((o) => o.packages.some((p) => p.tier === "Premium")).length,
    Custom: orders.filter((o) => o.packages.some((p) => p.tier === "Custom")).length,
  };

  return (
    <div className="space-y-6">
      {/* RBAC Context Banner */}
      <div
        className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${
          roleConfig.canViewRevenue
            ? "border-teal-500/30 bg-gradient-to-r from-teal-950/60 via-[#0D1526] to-emerald-950/40"
            : "border-amber-500/30 bg-gradient-to-r from-amber-950/40 via-[#0D1526] to-slate-900"
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              roleConfig.canViewRevenue
                ? "bg-teal-500/20 text-teal-300"
                : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {roleConfig.canViewRevenue ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <Lock className="h-5 w-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">{roleConfig.label}</span>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${roleConfig.badgeColor}`}>
                {roleConfig.canViewRevenue ? "FULL A-TO-Z VISIBILITY" : "SCOPED ACCESS"}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">{roleConfig.description}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => setActiveSection("order-builder")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Open Order Builder
          </button>
          <button
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            View Cart
            <ArrowUpRight className="h-3.5 w-3.5 text-teal-400" />
          </button>
        </div>
      </div>

      {/* Role-Specific KPI Row */}
      {roleConfig.canViewRevenue ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Gross Catering Revenue"
            value={formatINR(totalRevenue)}
            sub={`${formatINR(totalCollected)} collected • ${formatINR(totalRevenue - totalCollected)} balance due`}
            icon={IndianRupee}
            accent="teal"
            badge="+24.8% MoM"
          />
          <KpiCard
            label="Net Estimated Profit"
            value={formatINR(totalProfit)}
            sub={`${avgMargin}% net margin across ${orders.length} active events`}
            icon={TrendingUp}
            accent="emerald"
            badge="Owner Only"
          />
          <KpiCard
            label="Total Plates Booked"
            value={totalPlatesBooked.toLocaleString("en-IN")}
            sub={`${orders.filter((o) => o.status !== "Completed").length} upcoming/live events`}
            icon={Utensils}
            accent="sky"
            badge="Capacity 82%"
          />
          <KpiCard
            label="Crew & Fleet Deployed"
            value={`${activeCrewCount} Staff • ${vehicles.length} Vans`}
            sub={`${vesselsOutAtEvents.toLocaleString("en-IN")} vessels & plates at venues`}
            icon={Truck}
            accent="amber"
            badge={`${readyVehicles} Vans Ready`}
          />
        </div>
      ) : activeRole === "sub_admin_1" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Plates in Prep Queue"
            value={totalPlatesBooked.toLocaleString("en-IN")}
            sub={`Across ${kitchens.length} Govira Kitchen Hubs`}
            icon={ChefHat}
            accent="teal"
            badge="Kitchen Ops"
          />
          <KpiCard
            label="Low Stock / Reorder Alerts"
            value={`${lowStockItems.length} Items`}
            sub={
              lowStockItems.length > 0
                ? lowStockItems[0].name
                : "All ingredients & vessels healthy"
            }
            icon={AlertTriangle}
            accent="amber"
            badge="Action Needed"
          />
          <KpiCard
            label="Pending Purchase Orders"
            value={`${pendingPOs} POs`}
            sub={`${purchases.length} total procurement logs`}
            icon={Package}
            accent="sky"
            badge="Procurement"
          />
          <KpiCard
            label="Company Revenue & P&L"
            value="Restricted"
            sub="Only visible to Super Admin (Owner)"
            icon={Lock}
            accent="slate"
            badge="RBAC Protected"
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Active Event Dispatches"
            value={`${transfers.filter((t) => t.status !== "Reconciled").length} Active`}
            sub={`${transfers.length} total kitchen-to-venue transfers`}
            icon={Truck}
            accent="sky"
            badge="Live Fleet"
          />
          <KpiCard
            label="People Involved Today"
            value={`${orders.reduce((s, o) => s + o.totalPeopleInvolved, 0)} Crew`}
            sub={`${activeCrewCount} available/on-duty roster members`}
            icon={Users}
            accent="teal"
            badge="Shifts Synced"
          />
          <KpiCard
            label="Vessels & Plates at Venues"
            value={vesselsOutAtEvents.toLocaleString("en-IN")}
            sub="Track return & reconciliation post-event"
            icon={Package}
            accent="amber"
            badge="Return Watch"
          />
          <KpiCard
            label="Billing & Cash Totals"
            value="Restricted"
            sub="Only visible to Super Admin (Owner)"
            icon={Lock}
            accent="slate"
            badge="RBAC Protected"
          />
        </div>
      )}

      {/* Charts & Breakdown Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 cols: Revenue chart for Super Admin OR Operational Dispatch Schedule for Sub-Admins */}
        <div className="rounded-2xl border border-slate-800/80 bg-[#0D1526] p-5 lg:col-span-2">
          {roleConfig.canViewRevenue ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    6-Month Revenue vs Net Profit Trend
                  </h2>
                  <p className="text-xs text-slate-400">
                    Super Admin financial telemetry across Wedding, Corporate & Private bookings
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1.5 text-teal-300">
                    <span className="h-2.5 w-2.5 rounded-sm bg-teal-400" /> Gross Revenue
                  </span>
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/60" /> Net Profit
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-6 items-end gap-3 pt-4">
                {monthlySeries.map((m) => {
                  const revH = Math.round((m.rev / maxMonthlyRev) * 160);
                  const profH = Math.round((m.profit / maxMonthlyRev) * 160);
                  return (
                    <div key={m.month} className="group flex flex-col items-center gap-2">
                      <div className="text-[10px] font-semibold text-slate-400 opacity-0 transition group-hover:opacity-100">
                        {formatINR(m.rev)}
                      </div>
                      <div className="flex h-[168px] w-full items-end justify-center gap-1.5">
                        <div
                          style={{ height: `${revH}px` }}
                          className="w-4 rounded-t-md bg-gradient-to-t from-teal-600 to-teal-400 transition-all group-hover:brightness-110 sm:w-6"
                        />
                        <div
                          style={{ height: `${profH}px` }}
                          className="w-4 rounded-t-md bg-gradient-to-t from-emerald-700 to-emerald-400/80 transition-all group-hover:brightness-110 sm:w-6"
                        />
                      </div>
                      <div className="text-xs font-semibold text-slate-300">{m.month}</div>
                      <div className="text-[10px] text-slate-500">
                        {m.plates.toLocaleString("en-IN")} pl
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Kitchen Production & Venue Dispatch Queue
                  </h2>
                  <p className="text-xs text-slate-400">
                    Real-time plates, people involved & vessel load (financial columns hidden)
                  </p>
                </div>
                <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                  {orders.length} Events
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#080D18] p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-teal-400">{ord.orderNumber}</span>
                        <span className="text-sm font-semibold text-white">{ord.clientName}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {ord.eventDate} ({ord.mealSlot})
                        </span>
                        <span>• {ord.venueName}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-slate-200">
                        {ord.totalPlates} Plates
                      </span>
                      <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-sky-300">
                        {ord.totalPeopleInvolved} Crew
                      </span>
                      <span className="rounded-lg border border-teal-500/30 bg-teal-500/10 px-2.5 py-1 font-semibold text-teal-300">
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right col: Menu Tier Mix & Kitchen Health */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800/80 bg-[#0D1526] p-5">
            <h2 className="text-sm font-bold text-white">Menu Tier Demand</h2>
            <p className="text-xs text-slate-400">Basic • Starter • Premium • Custom</p>
            <div className="mt-4 space-y-3">
              {(["Premium", "Starter", "Basic", "Custom"] as const).map((tier) => {
                const count = tierCounts[tier];
                const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
                const barColor =
                  tier === "Premium"
                    ? "bg-teal-400"
                    : tier === "Starter"
                      ? "bg-sky-400"
                      : tier === "Basic"
                        ? "bg-slate-400"
                        : "bg-amber-400";
                return (
                  <div key={tier}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-medium text-slate-200">{tier} Tier</span>
                      <span className="text-slate-400">
                        {count} events ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.max(pct, 6)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-[#0D1526] p-5">
            <h2 className="text-sm font-bold text-white">Govira Kitchen Hubs</h2>
            <div className="mt-3 space-y-2.5">
              {kitchens.map((k) => (
                <div
                  key={k.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#080D18] px-3 py-2.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{k.name}</div>
                    <div className="text-[11px] text-slate-400">
                      Hygiene {k.hygieneScore}% • {k.activeOrdersToday} active today
                    </div>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      k.status === "Peak Load"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {k.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Event Orders Table */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#0D1526] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-white">Live Catering Event Pipeline</h2>
            <p className="text-xs text-slate-400">
              End-to-end tracking of Plates, Crew, Transport, Vessels & Order Status
            </p>
          </div>
          {roleConfig.canViewRevenue && (
            <button
              onClick={() => setActiveSection("sales")}
              className="text-xs font-semibold text-teal-400 hover:text-teal-300"
            >
              Open Full Revenue Ledger →
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-3 font-semibold">Order</th>
                <th className="pb-3 font-semibold">Event & Venue</th>
                <th className="pb-3 font-semibold">Menu Tier</th>
                <th className="pb-3 font-semibold">Plates</th>
                <th className="pb-3 font-semibold">People & Fleet</th>
                {roleConfig.canViewRevenue && <th className="pb-3 font-semibold">Total Value</th>}
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-bold text-teal-400">{ord.orderNumber}</td>
                  <td className="py-3">
                    <div className="font-semibold text-white">{ord.clientName}</div>
                    <div className="text-[11px] text-slate-400">
                      {ord.eventDate} • {ord.venueName}
                    </div>
                  </td>
                  <td className="py-3">
                    <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                      {ord.packages.map((p) => p.tier).join(", ")}
                    </span>
                  </td>
                  <td className="py-3 font-semibold text-white">{ord.totalPlates}</td>
                  <td className="py-3 text-slate-300">
                    {ord.totalPeopleInvolved} crew • {ord.vehicleIds.length} vans
                  </td>
                  {roleConfig.canViewRevenue && (
                    <td className="py-3 font-bold text-emerald-300">{formatINR(ord.grandTotal)}</td>
                  )}
                  <td className="py-3">
                    <span className="rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-300">
                      {ord.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
  badge,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: "teal" | "emerald" | "sky" | "amber" | "slate";
  badge: string;
}) {
  const accentMap = {
    teal: "bg-teal-500/15 text-teal-400 border-teal-500/30",
    emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    sky: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    amber: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    slate: "bg-slate-800 text-slate-400 border-slate-700",
  };
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-[#0D1526] p-4 transition hover:border-slate-700">
      <div className="flex items-center justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${accentMap[accent]}`}>
          <Icon className="h-4 w-4" />
        </div>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${accentMap[accent]}`}>
          {badge}
        </span>
      </div>
      <div className="mt-3 text-xs font-medium text-slate-400">{label}</div>
      <div className="mt-1 text-xl font-bold tracking-tight text-white">{value}</div>
      <div className="mt-1 truncate text-[11px] text-slate-400">{sub}</div>
    </div>
  );
}
