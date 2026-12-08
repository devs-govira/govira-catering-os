"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Minus,
  Package,
  Phone,
  Plus,
  ShoppingCart,
  Star,
} from "lucide-react";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";
import { StockTransfer } from "@/types/catering";

export function MenusView() {
  const { activeRole, menus, addPackageToCart, setActiveSection } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">
            Govira Menu Catalogue (Basic, Starter, Premium & Custom)
          </h2>
          <p className="text-xs text-slate-400">
            Standardized per-plate packages with dish breakdowns & instant cart ordering
          </p>
        </div>
        <button
          onClick={() => setActiveSection("order-builder")}
          className="rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400"
        >
          Open Custom Menu Studio →
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0D1526]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="p-4 font-semibold">Package Name</th>
              <th className="p-4 font-semibold">Tier</th>
              <th className="p-4 font-semibold">Dietary</th>
              <th className="p-4 font-semibold">Min Plates</th>
              {roleConfig.canViewRevenue && <th className="p-4 font-semibold">Rate / Plate</th>}
              {roleConfig.canViewProfitMargins && <th className="p-4 font-semibold">Est. Margin</th>}
              <th className="p-4 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {menus.map((m) => (
              <tr key={m.id} className="hover:bg-slate-800/30">
                <td className="p-4">
                  <div className="font-bold text-white">{m.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {m.items.slice(0, 4).join(" • ")}
                  </div>
                </td>
                <td className="p-4">
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 font-semibold text-teal-300">
                    {m.tier}
                  </span>
                </td>
                <td className="p-4 text-slate-300">{m.dietary}</td>
                <td className="p-4 font-semibold text-white">{m.minPlates}</td>
                {roleConfig.canViewRevenue && (
                  <td className="p-4 font-bold text-teal-300">{formatINR(m.pricePerPlate)}</td>
                )}
                {roleConfig.canViewProfitMargins && (
                  <td className="p-4 font-bold text-emerald-400">{m.marginPercent}%</td>
                )}
                <td className="p-4">
                  <button
                    onClick={() => addPackageToCart(m, m.minPlates)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:brightness-110"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Add to Cart
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InventoryView() {
  const { activeRole, vessels, adjustVesselStock } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const [catFilter, setCatFilter] = useState<string>("All");

  const categories = [
    "All",
    "Cooking Vessel",
    "Serving Chafing",
    "Plates & Cutlery",
    "Beverage Dispenser",
    "Raw Ingredient",
  ];

  const filtered = vessels.filter((v) => catFilter === "All" || v.category === catFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">
            Vessels, Tableware & Kitchen Stock Inventory
          </h2>
          <p className="text-xs text-slate-400">
            Real-time available vs deployed at events vs repair counts
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                catFilter === c
                  ? "bg-teal-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0D1526]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="p-4 font-semibold">Item / Vessel</th>
              <th className="p-4 font-semibold">Hub</th>
              <th className="p-4 font-semibold">Total Stock</th>
              <th className="p-4 font-semibold">At Events</th>
              <th className="p-4 font-semibold">Available Ready</th>
              {roleConfig.canViewRevenue && <th className="p-4 font-semibold">Rental / Unit</th>}
              <th className="p-4 font-semibold">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filtered.map((v) => {
              const avail = v.totalStock - v.inUseAtEvents - v.damagedOrRepair;
              const low = avail <= v.reorderPoint;
              return (
                <tr key={v.id} className="hover:bg-slate-800/30">
                  <td className="p-4">
                    <div className="flex items-center gap-2 font-bold text-white">
                      <Package className="h-4 w-4 text-teal-400" />
                      {v.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{v.category}</div>
                  </td>
                  <td className="p-4 text-slate-300">{v.kitchenLocation}</td>
                  <td className="p-4 font-semibold text-white">
                    {v.totalStock} {v.unit}
                  </td>
                  <td className="p-4 text-amber-300">{v.inUseAtEvents}</td>
                  <td className="p-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                        low
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {low && <AlertTriangle className="h-3 w-3" />}
                      {avail} {v.unit}
                    </span>
                  </td>
                  {roleConfig.canViewRevenue && (
                    <td className="p-4 font-semibold text-teal-300">
                      {v.rentalRatePerEvent > 0 ? formatINR(v.rentalRatePerEvent) : "Consumable"}
                    </td>
                  )}
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => adjustVesselStock(v.id, -1)}
                        className="rounded bg-slate-800 p-1 text-slate-300 hover:bg-slate-700"
                        title="Decrease stock"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => adjustVesselStock(v.id, 5)}
                        className="rounded bg-slate-800 p-1 text-slate-300 hover:bg-slate-700"
                        title="Add +5 stock"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PurchasesView() {
  const { activeRole, purchases, approvePurchaseOrder } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-white">Ingredient & Vessel Procurement Orders</h2>
        <p className="text-xs text-slate-400">
          Track vendor purchase orders for groceries, meats, dairy & banquet hardware
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0D1526]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="p-4 font-semibold">PO #</th>
              <th className="p-4 font-semibold">Supplier & Items</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Date</th>
              {roleConfig.canViewRevenue && <th className="p-4 font-semibold">PO Value</th>}
              <th className="p-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {purchases.map((po) => (
              <tr key={po.id} className="hover:bg-slate-800/30">
                <td className="p-4 font-bold text-teal-400">{po.poNumber}</td>
                <td className="p-4">
                  <div className="font-bold text-white">{po.supplierName}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{po.itemsSummary}</div>
                </td>
                <td className="p-4 text-slate-300">{po.category}</td>
                <td className="p-4 text-slate-400">{po.date}</td>
                {roleConfig.canViewRevenue && (
                  <td className="p-4 font-bold text-white">{formatINR(po.amount)}</td>
                )}
                <td className="p-4">
                  {po.status === "Pending Approval" && roleConfig.canApprovePurchases ? (
                    <button
                      onClick={() => approvePurchaseOrder(po.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-teal-400"
                    >
                      <Check className="h-3 w-3" /> Approve & Receive
                    </button>
                  ) : (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        po.status === "Received"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {po.status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SuppliersView() {
  const { activeRole, suppliers } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-white">Verified Catering Suppliers & Vendors</h2>
        <p className="text-xs text-slate-400">
          Direct farm, meat, dairy, spice & stainless/copper equipment partners
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {suppliers.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">{s.name}</h3>
                <p className="text-xs text-slate-400">{s.specialty}</p>
              </div>
              <span className="flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-400" /> {s.rating}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-[#080D18] p-3 text-xs">
              <div>
                <span className="text-slate-400">Contact: </span>
                <span className="font-semibold text-white">{s.contactPerson}</span>
              </div>
              <div className="flex items-center gap-1 text-slate-300">
                <Phone className="h-3 w-3 text-teal-400" /> {s.phone}
              </div>
              <div>
                <span className="text-slate-400">Lead Time: </span>
                <span className="font-semibold text-teal-300">{s.leadTimeHours} hrs</span>
              </div>
              {roleConfig.canViewRevenue && (
                <div>
                  <span className="text-slate-400">Monthly Spend: </span>
                  <span className="font-bold text-white">{formatINR(s.monthlySpend)}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TransfersView() {
  const { transfers, updateTransferStatus } = useCatering();

  const nextStatus: Record<StockTransfer["status"], StockTransfer["status"] | null> = {
    Dispatched: "Delivered at Venue",
    "Delivered at Venue": "Return Pending",
    "Return Pending": "Reconciled",
    Reconciled: null,
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-white">
          Kitchen-to-Venue Vessel & Stock Transfers
        </h2>
        <p className="text-xs text-slate-400">
          Track outgoing chafing dishes, copper handis, plates & post-event return reconciliation
        </p>
      </div>

      <div className="space-y-3">
        {transfers.map((tr) => {
          const next = nextStatus[tr.status];
          return (
            <div
              key={tr.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0D1526] p-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ArrowLeftRight className="h-4 w-4 text-teal-400" />
                  <span className="text-xs font-bold text-teal-400">{tr.transferCode}</span>
                  <span className="text-xs text-slate-400">• Order {tr.orderNumber}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    {tr.vehicleNumber}
                  </span>
                </div>
                <div className="text-sm font-bold text-white">
                  {tr.fromLocation} → {tr.toVenueOrHub}
                </div>
                <div className="text-xs text-slate-400">
                  {tr.vesselsSummary} ({tr.itemsCount} units) • By {tr.dispatchedBy}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    tr.status === "Reconciled"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : tr.status === "Delivered at Venue"
                        ? "bg-sky-500/20 text-sky-300"
                        : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {tr.status}
                </span>

                {next && (
                  <button
                    onClick={() => updateTransferStatus(tr.id, next)}
                    className="rounded-xl border border-teal-500/40 bg-teal-500/15 px-3 py-1.5 text-xs font-bold text-teal-300 hover:bg-teal-500/25"
                  >
                    Mark {next}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
