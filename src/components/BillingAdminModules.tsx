"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Check,
  Fuel,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";
import { CateringOrder } from "@/types/catering";

export function SalesView() {
  const { orders, updateOrderStatus } = useCatering();

  const totalRev = orders.reduce((s, o) => s + o.grandTotal, 0);
  const totalProfit = orders.reduce((s, o) => s + o.estimatedProfit, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4">
          <div className="text-xs text-slate-400">Total Booked Revenue</div>
          <div className="mt-1 text-2xl font-extrabold text-teal-300">{formatINR(totalRev)}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4">
          <div className="text-xs text-slate-400">Estimated Net Profit</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-400">{formatINR(totalProfit)}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4">
          <div className="text-xs text-slate-400">Average Order Value</div>
          <div className="mt-1 text-2xl font-extrabold text-white">
            {formatINR(orders.length > 0 ? Math.round(totalRev / orders.length) : 0)}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0D1526]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="p-4 font-semibold">Order #</th>
              <th className="p-4 font-semibold">Client & Venue</th>
              <th className="p-4 font-semibold">Plates / Crew</th>
              <th className="p-4 font-semibold">Grand Total</th>
              <th className="p-4 font-semibold">Paid / Balance</th>
              <th className="p-4 font-semibold">Profit</th>
              <th className="p-4 font-semibold">Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-slate-800/30">
                <td className="p-4 font-bold text-teal-400">{o.orderNumber}</td>
                <td className="p-4">
                  <div className="font-bold text-white">{o.clientName}</div>
                  <div className="text-[11px] text-slate-400">
                    {o.eventDate} ({o.mealSlot}) • {o.venueName}
                  </div>
                </td>
                <td className="p-4 text-slate-300">
                  {o.totalPlates} pl • {o.totalPeopleInvolved} crew
                </td>
                <td className="p-4 font-bold text-white">{formatINR(o.grandTotal)}</td>
                <td className="p-4">
                  <div className="font-semibold text-emerald-400">{formatINR(o.amountPaid)}</div>
                  <div className="text-[11px] text-amber-300">
                    Due: {formatINR(Math.max(0, o.grandTotal - o.amountPaid))}
                  </div>
                </td>
                <td className="p-4 font-bold text-teal-300">{formatINR(o.estimatedProfit)}</td>
                <td className="p-4">
                  <select
                    value={o.status}
                    onChange={(e) =>
                      updateOrderStatus(o.id, e.target.value as CateringOrder["status"])
                    }
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-teal-300"
                  >
                    <option>Confirmed</option>
                    <option>Prepping in Kitchen</option>
                    <option>Dispatched</option>
                    <option>Live Serving</option>
                    <option>Completed</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CashView() {
  const { settlements } = useCatering();
  const totalSettled = settlements.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/30 bg-[#0D1526] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Total Settled Cash, UPI & Bank Receipts</div>
            <div className="text-2xl font-extrabold text-teal-300">{formatINR(totalSettled)}</div>
          </div>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          Super Admin Verified Ledger
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0D1526]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="p-4 font-semibold">Order #</th>
              <th className="p-4 font-semibold">Client</th>
              <th className="p-4 font-semibold">Type</th>
              <th className="p-4 font-semibold">Method</th>
              <th className="p-4 font-semibold">Received By</th>
              <th className="p-4 font-semibold">Amount</th>
              <th className="p-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {settlements.map((cs) => (
              <tr key={cs.id} className="hover:bg-slate-800/30">
                <td className="p-4 font-bold text-teal-400">{cs.orderNumber}</td>
                <td className="p-4 font-semibold text-white">{cs.clientName}</td>
                <td className="p-4 text-slate-300">{cs.type}</td>
                <td className="p-4 text-slate-300">{cs.method}</td>
                <td className="p-4 text-slate-400">{cs.receivedBy}</td>
                <td className="p-4 font-bold text-emerald-400">{formatINR(cs.amount)}</td>
                <td className="p-4">
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    {cs.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TransportView() {
  const { activeRole, vehicles, orders } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-white">
          Catering Transport Fleet & Event Shift Logistics
        </h2>
        <p className="text-xs text-slate-400">
          Insulated food vans, chilled trucks, vessel tempos & active venue assignments
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                <Truck className="h-5 w-5" />
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  v.status === "Ready at Hub"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : v.status === "En Route"
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-sky-500/20 text-sky-300"
                }`}
              >
                {v.status}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">{v.name}</h3>
              <p className="text-xs text-slate-400">
                {v.vehicleNumber} • {v.type}
              </p>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-[#080D18] p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Plate Capacity</span>
                <span className="font-bold text-white">{v.plateCapacity} Plates</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Driver</span>
                <span className="text-slate-200">{v.driverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1 text-slate-400">
                  <Fuel className="h-3.5 w-3.5" /> Fuel Level
                </span>
                <span className="font-semibold text-emerald-300">{v.fuelLevelPercent}%</span>
              </div>
              {roleConfig.canViewRevenue && (
                <div className="flex justify-between border-t border-slate-800 pt-1.5">
                  <span className="text-slate-400">Tariff</span>
                  <span className="font-semibold text-teal-300">
                    {formatINR(v.baseFee)} + ₹{v.perKmRate}/km
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Upcoming Shift Assignments */}
      <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5">
        <h3 className="mb-3 text-sm font-bold text-white">Active Event Dispatch & Shift Schedule</h3>
        <div className="space-y-2.5">
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#080D18] p-3 text-xs"
            >
              <div>
                <span className="font-bold text-teal-400">{o.orderNumber}</span>
                <span className="mx-2 text-slate-500">•</span>
                <span className="font-semibold text-white">{o.clientName}</span>
                <div className="text-[11px] text-slate-400">
                  {o.eventDate} ({o.mealSlot}) → {o.venueName} ({o.distanceKm} km)
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-800 px-2.5 py-1 font-semibold text-sky-300">
                  {o.vehicleIds.length} Vans Assigned
                </span>
                <span className="rounded bg-slate-800 px-2.5 py-1 font-semibold text-amber-300">
                  {o.totalPeopleInvolved} Crew Shift
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StaffView() {
  const { activeRole, staff } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const [roleFilter, setRoleFilter] = useState("All");

  const roles = ["All", "Head Chef", "Sous Chef", "Event Captain", "Buffet Server", "Live Counter Chef", "Cleaner & Utility", "Fleet Driver"];
  const filtered = staff.filter((s) => roleFilter === "All" || s.role === roleFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Catering Staff, Chefs & Event Crew</h2>
          <p className="text-xs text-slate-400">
            People involved across kitchen production, buffet service, live counters & cleaning
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {roles.map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                roleFilter === r
                  ? "bg-teal-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{s.name}</h3>
                  <p className="text-xs text-teal-300">{s.role}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  s.status === "Available"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {s.status}
              </span>
            </div>

            <div className="space-y-1 text-xs text-slate-300 rounded-xl border border-slate-800 bg-[#080D18] p-3">
              <div>Hub: {s.kitchenBranch}</div>
              <div>Shift: {s.shiftSlot}</div>
              <div className="flex items-center justify-between pt-1">
                <span className="flex items-center gap-1 text-slate-400">
                  <Phone className="h-3 w-3" /> {s.phone}
                </span>
                {roleConfig.canViewRevenue && (
                  <span className="font-bold text-teal-300">{formatINR(s.perEventPay)}/event</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReportsView() {
  const { activeRole, orders, vessels } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  const totalPlates = orders.reduce((s, o) => s + o.totalPlates, 0);
  const totalCrew = orders.reduce((s, o) => s + o.totalPeopleInvolved, 0);
  const totalRevenue = orders.reduce((s, o) => s + o.grandTotal, 0);
  const totalProfit = orders.reduce((s, o) => s + o.estimatedProfit, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-white">
          {roleConfig.canViewRevenue
            ? "Executive Financial & Catering Performance Reports"
            : "Operational Efficiency & Dispatch Reports"}
        </h2>
        <p className="text-xs text-slate-400">
          {roleConfig.canViewRevenue
            ? "Full revenue, GST, margin & unit economics report for Super Admin"
            : "Scoped operational metrics (financial revenue & margin columns hidden by RBAC)"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4">
          <div className="text-xs text-slate-400">Total Plates Served / Booked</div>
          <div className="mt-1 text-2xl font-extrabold text-white">
            {totalPlates.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4">
          <div className="text-xs text-slate-400">Total Crew Deployments</div>
          <div className="mt-1 text-2xl font-extrabold text-sky-300">{totalCrew} Shifts</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4">
          <div className="text-xs text-slate-400">
            {roleConfig.canViewRevenue ? "Gross Catering Revenue" : "Vessel Fleet Utilization"}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-teal-300">
            {roleConfig.canViewRevenue
              ? formatINR(totalRevenue)
              : `${Math.round(
                  (vessels.reduce((s, v) => s + v.inUseAtEvents, 0) /
                    Math.max(1, vessels.reduce((s, v) => s + v.totalStock, 0))) *
                    100
                )}% Active`}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4">
          <div className="text-xs text-slate-400">
            {roleConfig.canViewRevenue ? "Net Operating Profit" : "On-Time Dispatch SLA"}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-400">
            {roleConfig.canViewRevenue ? formatINR(totalProfit) : "98.6%"}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OwnerIntelligenceView() {
  const { orders, vessels } = useCatering();
  const totalRevenue = orders.reduce((s, o) => s + o.grandTotal, 0);
  const damagedCount = vessels.reduce((s, v) => s + v.damagedOrRepair, 0);

  const insights = [
    {
      title: "High-Margin Upsell Opportunity: Premium Wedding Tier",
      impact: "+₹2.8L / month potential",
      detail:
        "Premium packages deliver 44–45% net margin vs 34% on Basic. Adding a Live Banarasi Chaat + Mocktail Bar increases average plate revenue by ₹215.",
      tone: "teal",
    },
    {
      title: "Vessel & Crockery Loss Watch",
      impact: `${damagedCount} units in repair`,
      detail:
        "Bone China Banquet Plates show highest breakage (65 units). Enforce post-event Sub-Admin 2 reconciliation within 4 hours of venue pack-up.",
      tone: "amber",
    },
    {
      title: "Peak Wedding Week Capacity Forecast (Dec 14 – Dec 22)",
      impact: "88% Kitchen Load Projected",
      detail: `Current pipeline sits at ${formatINR(totalRevenue)}. MVP Central Mega Kitchen should pre-stage 20 extra Chafing Dishes and lock 12 backup Buffet Servers.`,
      tone: "emerald",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl border border-teal-500/30 bg-gradient-to-r from-teal-950/60 to-[#0D1526] p-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">Govira Owner Intelligence (Super Admin AI)</h2>
          <p className="text-xs text-slate-300">
            Automated profit margin optimization, vessel leakage audits, and catering demand forecasting
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {insights.map((ins) => (
          <div
            key={ins.title}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0D1526] p-5 space-y-3"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-bold text-teal-300">
                <TrendingUp className="h-3 w-3" /> {ins.impact}
              </span>
              <h3 className="text-sm font-bold text-white">{ins.title}</h3>
              <p className="text-xs leading-relaxed text-slate-400">{ins.detail}</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
              <AlertCircle className="h-3.5 w-3.5" /> Exclusive to Super Admin
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsView() {
  const { resetDemoData } = useCatering();
  const [resetDone, setResetDone] = useState(false);

  const matrix = [
    { feature: "Total Company Revenue & Profit Margins", superAdmin: true, sub1: false, sub2: false },
    { feature: "Owner Intelligence & Cash Settlements", superAdmin: true, sub1: false, sub2: false },
    { feature: "Order Builder & Amazon-style Cart", superAdmin: true, sub1: true, sub2: true },
    { feature: "Menu Packages (Basic / Starter / Premium / Custom)", superAdmin: true, sub1: true, sub2: false },
    { feature: "Procurement Purchases & Suppliers", superAdmin: true, sub1: true, sub2: false },
    { feature: "Vessels & Inventory Quantities", superAdmin: true, sub1: true, sub2: true },
    { feature: "Stock Transfers (Kitchen → Venue)", superAdmin: true, sub1: true, sub2: true },
    { feature: "Transport Fleet & People Involved (Crew)", superAdmin: true, sub1: false, sub2: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0D1526] p-5">
        <div>
          <h2 className="text-base font-bold text-white">
            Govira CateringOS Settings & RBAC Matrix
          </h2>
          <p className="text-xs text-slate-400">
            Role-Based Access Control separating Owner (A-to-Z) from Sub-Admin 1 & Sub-Admin 2
          </p>
        </div>
        <button
          onClick={() => {
            resetDemoData();
            setResetDone(true);
            setTimeout(() => setResetDone(false), 3000);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {resetDone ? "Demo Data Reset!" : "Reset Demo Data"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0D1526]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="p-4 font-semibold">Module / Capability</th>
              <th className="p-4 font-semibold text-teal-300">Super Admin (Owner)</th>
              <th className="p-4 font-semibold text-amber-300">Sub-Admin 1 (Kitchen)</th>
              <th className="p-4 font-semibold text-sky-300">Sub-Admin 2 (Logistics)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {matrix.map((row) => (
              <tr key={row.feature} className="hover:bg-slate-800/30">
                <td className="p-4 font-medium text-white">{row.feature}</td>
                <td className="p-4">
                  <AccessPill allowed={row.superAdmin} />
                </td>
                <td className="p-4">
                  <AccessPill allowed={row.sub1} />
                </td>
                <td className="p-4">
                  <AccessPill allowed={row.sub2} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5 text-xs text-slate-300">
        <div className="flex items-center gap-2 font-bold text-white">
          <ShieldCheck className="h-4 w-4 text-teal-400" />
          Powered by Govira Technologies (govira.tech)
        </div>
        <p className="mt-1 text-slate-400">
          Built for Govira Catering • Visakhapatnam • GSTIN: 37AABCG8821K1Z9 • Deployment-ready for GitHub & Vercel.
        </p>
      </div>
    </div>
  );
}

function AccessPill({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
      <Check className="h-3 w-3" /> Allowed
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
      Hidden
    </span>
  );
}
