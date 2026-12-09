"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Minus,
  Package,
  Pencil,
  Phone,
  Plus,
  ShoppingCart,
  Star,
  Trash2,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Modal } from "@/components/Modal";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";
import {
  DietaryType,
  MenuPackage,
  MenuTier,
  PurchaseOrder,
  StockTransfer,
  Supplier,
  VesselInventoryItem,
} from "@/types/catering";

export function MenusView() {
  const {
    activeRole,
    menus,
    addCustomMenuPackage,
    updateMenuPackage,
    deleteMenuPackage,
    addPackageToCart,
    setActiveSection,
  } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MenuPackage | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MenuPackage | null>(null);
  const [form, setForm] = useState({
    name: "",
    tier: "Starter" as MenuTier,
    tagline: "",
    dietary: "Veg" as DietaryType,
    pricePerPlate: 450,
    minPlates: 50,
    itemsText: "Welcome Drink, 2 Starters, Biryani, Curries, Dessert",
    marginPercent: 38,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      tier: "Starter",
      tagline: "Curated Govira Catering buffet menu",
      dietary: "Veg",
      pricePerPlate: 450,
      minPlates: 50,
      itemsText: "Welcome Drink, Paneer Tikka, Veg Dum Biryani, Paneer Butter Masala, Gulab Jamun",
      marginPercent: 38,
    });
    setModalOpen(true);
  };

  const openEdit = (m: MenuPackage) => {
    setEditing(m);
    setForm({
      name: m.name,
      tier: m.tier,
      tagline: m.tagline,
      dietary: m.dietary,
      pricePerPlate: m.pricePerPlate,
      minPlates: m.minPlates,
      itemsText: m.items.join(", "),
      marginPercent: m.marginPercent,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const items = form.itemsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (editing) {
      updateMenuPackage({
        ...editing,
        name: form.name,
        tier: form.tier,
        tagline: form.tagline,
        dietary: form.dietary,
        pricePerPlate: roleConfig.canEditPricing ? form.pricePerPlate : editing.pricePerPlate,
        minPlates: form.minPlates,
        items,
        marginPercent: roleConfig.canEditPricing ? form.marginPercent : editing.marginPercent,
      });
    } else {
      addCustomMenuPackage({
        id: `pkg-${Date.now()}`,
        name: form.name,
        tier: form.tier,
        tagline: form.tagline,
        dietary: form.dietary,
        pricePerPlate: roleConfig.canEditPricing ? form.pricePerPlate : 450,
        minPlates: form.minPlates,
        rating: 4.8,
        ordersCount: 0,
        items,
        prepLeadHours: 6,
        marginPercent: roleConfig.canEditPricing ? form.marginPercent : 38,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Govira Menu Catalogue (Basic, Starter, Premium & Custom)
          </h2>
          <p className="text-xs text-slate-500">
            Create, edit, or delete catering packages and add directly to event cart
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
          >
            <Plus className="h-3.5 w-3.5" /> Create Package
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("order-builder")}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Open Custom Menu Studio →
          </button>
        </div>
      </div>

      {/* Mobile Cards (< md) */}
      <div className="space-y-3 md:hidden">
        {menus.map((m) => (
          <div key={m.id} className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                  {m.tier} • {m.dietary}
                </span>
                <div className="mt-1.5 text-sm font-bold text-slate-900">{m.name}</div>
              </div>
              {canSeeFinancials && (
                <div className="text-right font-bold text-teal-700">
                  {formatINR(m.pricePerPlate)}
                  <div className="text-[10px] font-normal text-slate-500">/ plate</div>
                </div>
              )}
            </div>
            <div className="text-[11px] text-slate-500">{m.items.slice(0, 4).join(" • ")}</div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
              <span className="text-slate-600">Min {m.minPlates} plates</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addPackageToCart(m, m.minPlates)}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1.5 text-[11px] font-bold text-slate-950"
                >
                  <ShoppingCart className="h-3.5 w-3.5" /> Add
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  aria-label={`Edit ${m.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(m)}
                  aria-label={`Delete ${m.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <th className="p-4 font-semibold">Package Name</th>
              <th className="p-4 font-semibold">Tier</th>
              <th className="p-4 font-semibold">Dietary</th>
              <th className="p-4 font-semibold">Min Plates</th>
              {canSeeFinancials && <th className="p-4 font-semibold">Rate / Plate</th>}
              {roleConfig.canViewProfitMargins && <th className="p-4 font-semibold">Est. Margin</th>}
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {menus.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50">
                <td className="p-4">
                  <div className="font-bold text-slate-900">{m.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {m.items.slice(0, 4).join(" • ")}
                  </div>
                </td>
                <td className="p-4">
                  <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 font-bold text-teal-700">
                    {m.tier}
                  </span>
                </td>
                <td className="p-4 text-slate-700">{m.dietary}</td>
                <td className="p-4 font-semibold text-slate-900">{m.minPlates}</td>
                {canSeeFinancials && (
                  <td className="p-4 font-bold text-teal-700">{formatINR(m.pricePerPlate)}</td>
                )}
                {roleConfig.canViewProfitMargins && (
                  <td className="p-4 font-bold text-emerald-700">{m.marginPercent}%</td>
                )}
                <td className="p-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => addPackageToCart(m, m.minPlates)}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-500"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                      aria-label={`Edit ${m.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(m)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${m.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Menu Package" : "Create Menu Package"}
        subtitle="Set package tier, dietary category, min plates & dish list"
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Package Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Tier</label>
            <select
              aria-label="Menu tier"
              value={form.tier}
              onChange={(e) => setForm({ ...form, tier: e.target.value as MenuTier })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Basic</option>
              <option>Starter</option>
              <option>Premium</option>
              <option>Custom</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Dietary</label>
            <select
              aria-label="Dietary preference"
              value={form.dietary}
              onChange={(e) => setForm({ ...form, dietary: e.target.value as DietaryType })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Veg</option>
              <option>Non-Veg</option>
              <option>Veg & Non-Veg</option>
              <option>Jain Friendly</option>
            </select>
          </div>
          {roleConfig.canEditPricing && canSeeFinancials && (
            <div>
              <label className="mb-1 block font-semibold text-slate-700">Price / Plate (₹)</label>
              <input
                type="number"
                min={50}
                value={form.pricePerPlate}
                onChange={(e) => setForm({ ...form, pricePerPlate: Number(e.target.value) || 50 })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Suggested Min Plates</label>
            <input
              type="number"
              min={1}
              value={form.minPlates}
              onChange={(e) => setForm({ ...form, minPlates: Number(e.target.value) || 1 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">
              Dishes Included (comma-separated)
            </label>
            <textarea
              rows={3}
              value={form.itemsText}
              onChange={(e) => setForm({ ...form, itemsText: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          {roleConfig.canEditPricing && roleConfig.canViewProfitMargins && (
            <div>
              <label className="mb-1 block font-semibold text-slate-700">Margin (%)</label>
              <input
                type="number"
                min={5}
                max={80}
                value={form.marginPercent}
                onChange={(e) => setForm({ ...form, marginPercent: Number(e.target.value) || 35 })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white hover:bg-teal-700"
            >
              {editing ? "Save Changes" : "Create Package"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Menu Package"
        itemName={pendingDelete?.name || ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteMenuPackage(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

export function InventoryView() {
  const {
    activeRole,
    vessels,
    addVesselItem,
    updateVesselItem,
    deleteVesselItem,
    adjustVesselStock,
  } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  const [catFilter, setCatFilter] = useState<string>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VesselInventoryItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<VesselInventoryItem | null>(null);
  const [form, setForm] = useState<Omit<VesselInventoryItem, "id">>({
    name: "",
    category: "Cooking Vessel",
    unit: "Units",
    totalStock: 20,
    inUseAtEvents: 0,
    damagedOrRepair: 0,
    reorderPoint: 5,
    unitCost: 2500,
    rentalRatePerEvent: 200,
    kitchenLocation: "MVP Central Mega Kitchen",
  });

  const categories = [
    "All",
    "Cooking Vessel",
    "Serving Chafing",
    "Plates & Cutlery",
    "Beverage Dispenser",
    "Raw Ingredient",
  ];

  const filtered = vessels.filter((v) => catFilter === "All" || v.category === catFilter);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      category: "Cooking Vessel",
      unit: "Units",
      totalStock: 25,
      inUseAtEvents: 0,
      damagedOrRepair: 0,
      reorderPoint: 5,
      unitCost: 2500,
      rentalRatePerEvent: 200,
      kitchenLocation: "MVP Central Mega Kitchen",
    });
    setModalOpen(true);
  };

  const openEdit = (v: VesselInventoryItem) => {
    setEditing(v);
    setForm({
      name: v.name,
      category: v.category,
      unit: v.unit,
      totalStock: v.totalStock,
      inUseAtEvents: v.inUseAtEvents,
      damagedOrRepair: v.damagedOrRepair,
      reorderPoint: v.reorderPoint,
      unitCost: v.unitCost,
      rentalRatePerEvent: v.rentalRatePerEvent,
      kitchenLocation: v.kitchenLocation,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateVesselItem({
        ...form,
        id: editing.id,
        unitCost: roleConfig.canEditPricing ? form.unitCost : editing.unitCost,
        rentalRatePerEvent: roleConfig.canEditPricing
          ? form.rentalRatePerEvent
          : editing.rentalRatePerEvent,
      });
    } else {
      addVesselItem({
        ...form,
        id: `v-${Date.now()}`,
        unitCost: roleConfig.canEditPricing ? form.unitCost : 2500,
        rentalRatePerEvent: roleConfig.canEditPricing ? form.rentalRatePerEvent : 200,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Vessels, Tableware & Kitchen Stock Inventory
          </h2>
          <p className="text-xs text-slate-500">
            Real-time stock levels — add items, edit counts, or adjust quantities by +1 / -1
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-3.5 w-3.5" /> Add Vessel / Stock
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => setCatFilter(c)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              catFilter === c
                ? "bg-teal-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Mobile Cards (< md) */}
      <div className="space-y-3 md:hidden">
        {filtered.map((v) => {
          const avail = Math.max(0, v.totalStock - v.inUseAtEvents - v.damagedOrRepair);
          const low = avail <= v.reorderPoint;
          return (
            <div key={v.id} className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900">{v.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {v.category} • {v.kitchenLocation}
                  </div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    low ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {low && <AlertTriangle className="h-3 w-3" />}
                  {avail} avail
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
                <span className="text-slate-600">
                  Total: <strong>{v.totalStock}</strong> • Events: <strong>{v.inUseAtEvents}</strong>
                  {canSeeFinancials && v.rentalRatePerEvent > 0
                    ? ` • ${formatINR(v.rentalRatePerEvent)}/unit`
                    : ""}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustVesselStock(v.id, -1)}
                    aria-label={`Decrease stock for ${v.name}`}
                    className="rounded border border-slate-200 bg-slate-50 p-1 text-slate-700"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustVesselStock(v.id, 1)}
                    aria-label={`Increase stock for ${v.name}`}
                    className="rounded border border-slate-200 bg-slate-50 p-1 text-slate-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(v)}
                    aria-label={`Edit ${v.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(v)}
                    aria-label={`Delete ${v.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <th className="p-4 font-semibold">Item / Vessel</th>
              <th className="p-4 font-semibold">Hub</th>
              <th className="p-4 font-semibold">Total Stock</th>
              <th className="p-4 font-semibold">At Events</th>
              <th className="p-4 font-semibold">Available Ready</th>
              {canSeeFinancials && <th className="p-4 font-semibold">Rental / Unit</th>}
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((v) => {
              const avail = Math.max(0, v.totalStock - v.inUseAtEvents - v.damagedOrRepair);
              const low = avail <= v.reorderPoint;
              return (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="p-4">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <Package className="h-4 w-4 text-teal-600" />
                      {v.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{v.category}</div>
                  </td>
                  <td className="p-4 text-slate-600">{v.kitchenLocation}</td>
                  <td className="p-4 font-semibold text-slate-900">
                    {v.totalStock} {v.unit}
                  </td>
                  <td className="p-4 font-semibold text-amber-700">{v.inUseAtEvents}</td>
                  <td className="p-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                        low ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {low && <AlertTriangle className="h-3 w-3" />}
                      {avail} {v.unit}
                    </span>
                  </td>
                  {canSeeFinancials && (
                    <td className="p-4 font-bold text-teal-700">
                      {v.rentalRatePerEvent > 0 ? formatINR(v.rentalRatePerEvent) : "Consumable"}
                    </td>
                  )}
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => adjustVesselStock(v.id, -1)}
                        className="rounded border border-slate-200 bg-slate-50 p-1 text-slate-700 hover:bg-slate-200"
                        aria-label={`Decrease stock for ${v.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustVesselStock(v.id, 1)}
                        className="rounded border border-slate-200 bg-slate-50 p-1 text-slate-700 hover:bg-slate-200"
                        aria-label={`Increase stock for ${v.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(v)}
                        className="ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                        aria-label={`Edit ${v.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(v)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${v.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Vessel / Stock Item" : "Add Vessel / Stock Item"}
        subtitle="Manage stock quantities and hub location"
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Item Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Category</label>
            <select
              aria-label="Vessel or stock category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as VesselInventoryItem["category"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Cooking Vessel</option>
              <option>Serving Chafing</option>
              <option>Plates & Cutlery</option>
              <option>Beverage Dispenser</option>
              <option>Raw Ingredient</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Unit Label</label>
            <input
              required
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Total Stock</label>
            <input
              type="number"
              min={0}
              value={form.totalStock}
              onChange={(e) => setForm({ ...form, totalStock: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">In Use at Events</label>
            <input
              type="number"
              min={0}
              value={form.inUseAtEvents}
              onChange={(e) => setForm({ ...form, inUseAtEvents: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Damaged / Repair</label>
            <input
              type="number"
              min={0}
              value={form.damagedOrRepair}
              onChange={(e) => setForm({ ...form, damagedOrRepair: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          {roleConfig.canEditPricing && canSeeFinancials && (
            <>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Purchase Unit Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.unitCost}
                  onChange={(e) => setForm({ ...form, unitCost: Number(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Rental Rate / Event (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.rentalRatePerEvent}
                  onChange={(e) =>
                    setForm({ ...form, rentalRatePerEvent: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>
            </>
          )}
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Kitchen Hub</label>
            <input
              value={form.kitchenLocation}
              onChange={(e) => setForm({ ...form, kitchenLocation: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white hover:bg-teal-700"
            >
              {editing ? "Save Changes" : "Add Item"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Inventory Item"
        itemName={pendingDelete?.name || ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteVesselItem(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

export function PurchasesView() {
  const {
    activeRole,
    purchases,
    addPurchaseOrder,
    updatePurchaseOrder,
    approvePurchaseOrder,
    deletePurchaseOrder,
  } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PurchaseOrder | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PurchaseOrder | null>(null);
  const [form, setForm] = useState<Omit<PurchaseOrder, "id">>({
    poNumber: `PO-2026-${885 + purchases.length}`,
    supplierName: "Coastal Agro & Basmati Traders",
    category: "Groceries & Spices",
    itemsSummary: "",
    date: new Date().toISOString().slice(0, 10),
    amount: 45000,
    status: "Pending Approval",
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      poNumber: `PO-2026-${885 + purchases.length}`,
      supplierName: "Coastal Agro & Basmati Traders",
      category: "Groceries & Spices",
      itemsSummary: "",
      date: new Date().toISOString().slice(0, 10),
      amount: 45000,
      status: "Pending Approval",
    });
    setModalOpen(true);
  };

  const openEdit = (po: PurchaseOrder) => {
    setEditing(po);
    setForm({
      poNumber: po.poNumber,
      supplierName: po.supplierName,
      category: po.category,
      itemsSummary: po.itemsSummary,
      date: po.date,
      amount: po.amount,
      status: po.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.itemsSummary.trim()) return;
    if (editing) {
      updatePurchaseOrder({
        ...form,
        id: editing.id,
        amount: roleConfig.canEditPricing ? form.amount : editing.amount,
      });
    } else {
      addPurchaseOrder({
        ...form,
        id: `po-${Date.now()}`,
        amount: roleConfig.canEditPricing ? form.amount : 0,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Ingredient & Vessel Procurement Orders
          </h2>
          <p className="text-xs text-slate-500">
            Create, edit, approve, or delete vendor purchase orders
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-3.5 w-3.5" /> New Purchase Order
        </button>
      </div>

      {/* Mobile Cards (< md) */}
      <div className="space-y-3 md:hidden">
        {purchases.map((po) => (
          <div key={po.id} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-teal-700">{po.poNumber}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  po.status === "Received"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {po.status}
              </span>
            </div>
            <div className="font-bold text-slate-900">{po.supplierName}</div>
            <div className="text-[11px] text-slate-500">{po.itemsSummary}</div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-2">
              <span className="text-slate-600">
                {po.date}
                {canSeeFinancials ? ` • ${formatINR(po.amount)}` : ""}
              </span>
              <div className="flex items-center gap-1">
                {po.status === "Pending Approval" && roleConfig.canApprovePurchases && (
                  <button
                    type="button"
                    onClick={() => approvePurchaseOrder(po.id)}
                    className="rounded-lg bg-teal-600 px-2 py-1 text-[11px] font-bold text-white"
                  >
                    Approve
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(po)}
                  aria-label={`Edit purchase order ${po.poNumber}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(po)}
                  aria-label={`Delete purchase order ${po.poNumber}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <th className="p-4 font-semibold">PO #</th>
              <th className="p-4 font-semibold">Supplier & Items</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Date</th>
              {canSeeFinancials && <th className="p-4 font-semibold">PO Value</th>}
              <th className="p-4 font-semibold">Status & Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {purchases.map((po) => (
              <tr key={po.id} className="hover:bg-slate-50">
                <td className="p-4 font-bold text-teal-700">{po.poNumber}</td>
                <td className="p-4">
                  <div className="font-bold text-slate-900">{po.supplierName}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">{po.itemsSummary}</div>
                </td>
                <td className="p-4 text-slate-700">{po.category}</td>
                <td className="p-4 text-slate-500">{po.date}</td>
                {canSeeFinancials && (
                  <td className="p-4 font-bold text-slate-900">{formatINR(po.amount)}</td>
                )}
                <td className="p-4">
                  <div className="flex items-center gap-1.5">
                    {po.status === "Pending Approval" && roleConfig.canApprovePurchases ? (
                      <button
                        type="button"
                        onClick={() => approvePurchaseOrder(po.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-700"
                      >
                        <Check className="h-3 w-3" /> Approve
                      </button>
                    ) : (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          po.status === "Received"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {po.status}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(po)}
                      aria-label={`Edit purchase order ${po.poNumber}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(po)}
                      aria-label={`Delete purchase order ${po.poNumber}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Purchase Order" : "Create Purchase Order"}
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">PO Number</label>
            <input
              required
              value={form.poNumber}
              onChange={(e) => setForm({ ...form, poNumber: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Supplier Name</label>
            <input
              required
              value={form.supplierName}
              onChange={(e) => setForm({ ...form, supplierName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Category</label>
            <select
              aria-label="Purchase category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as PurchaseOrder["category"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Groceries & Spices</option>
              <option>Fresh Produce & Meat</option>
              <option>Dairy & Sweets</option>
              <option>Vessels & Crockery</option>
              <option>Packaging & Disposables</option>
            </select>
          </div>
          {roleConfig.canEditPricing && canSeeFinancials && (
            <div>
              <label className="mb-1 block font-semibold text-slate-700">PO Value (₹)</label>
              <input
                type="number"
                min={0}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) || 0 })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Items Summary</label>
            <textarea
              required
              rows={2}
              value={form.itemsSummary}
              onChange={(e) => setForm({ ...form, itemsSummary: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white">
              {editing ? "Save PO" : "Create PO"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Purchase Order"
        itemName={pendingDelete?.poNumber || ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deletePurchaseOrder(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

export function SuppliersView() {
  const { activeRole, suppliers, addSupplier, updateSupplier, deleteSupplier } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Supplier | null>(null);
  const [form, setForm] = useState<Omit<Supplier, "id">>({
    name: "",
    specialty: "",
    city: "Visakhapatnam",
    contactPerson: "",
    phone: "",
    rating: 4.8,
    leadTimeHours: 6,
    monthlySpend: 150000,
    status: "Verified Partner",
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      specialty: "",
      city: "Visakhapatnam",
      contactPerson: "",
      phone: "+91 ",
      rating: 4.8,
      leadTimeHours: 6,
      monthlySpend: 150000,
      status: "Verified Partner",
    });
    setModalOpen(true);
  };

  const openEdit = (s: Supplier) => {
    setEditing(s);
    setForm({
      name: s.name,
      specialty: s.specialty,
      city: s.city,
      contactPerson: s.contactPerson,
      phone: s.phone,
      rating: s.rating,
      leadTimeHours: s.leadTimeHours,
      monthlySpend: s.monthlySpend,
      status: s.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateSupplier({
        ...form,
        id: editing.id,
        monthlySpend: roleConfig.canEditPricing ? form.monthlySpend : editing.monthlySpend,
      });
    } else {
      addSupplier({
        ...form,
        id: `sup-${Date.now()}`,
        monthlySpend: roleConfig.canEditPricing ? form.monthlySpend : 0,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Verified Catering Suppliers & Vendors
          </h2>
          <p className="text-xs text-slate-500">
            Direct farm, meat, dairy, spice & stainless/copper equipment partners
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-3.5 w-3.5" /> Add Supplier
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {suppliers.map((s) => (
          <div
            key={s.id}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{s.name}</h3>
                <p className="text-xs text-slate-500">{s.specialty}</p>
              </div>
              <div className="flex items-center gap-1">
                <span className="flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {s.rating}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  aria-label={`Edit supplier ${s.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(s)}
                  aria-label={`Delete supplier ${s.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:grid-cols-2">
              <div>
                <span className="text-slate-500">Contact: </span>
                <span className="font-semibold text-slate-900">{s.contactPerson}</span>
              </div>
              <div className="flex items-center gap-1 text-slate-700">
                <Phone className="h-3 w-3 text-teal-600" /> {s.phone}
              </div>
              <div>
                <span className="text-slate-500">Lead Time: </span>
                <span className="font-bold text-teal-700">{s.leadTimeHours} hrs</span>
              </div>
              {canSeeFinancials && (
                <div>
                  <span className="text-slate-500">Monthly Spend: </span>
                  <span className="font-bold text-slate-900">{formatINR(s.monthlySpend)}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Supplier" : "Add Supplier"}
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Supplier Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Specialty</label>
            <input
              required
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Contact Person</label>
            <input
              required
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Phone</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Lead Time (hrs)</label>
            <input
              type="number"
              min={1}
              value={form.leadTimeHours}
              onChange={(e) => setForm({ ...form, leadTimeHours: Number(e.target.value) || 1 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          {roleConfig.canEditPricing && canSeeFinancials && (
            <div>
              <label className="mb-1 block font-semibold text-slate-700">Monthly Spend (₹)</label>
              <input
                type="number"
                min={0}
                value={form.monthlySpend}
                onChange={(e) => setForm({ ...form, monthlySpend: Number(e.target.value) || 0 })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white">
              {editing ? "Save Supplier" : "Add Supplier"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Supplier"
        itemName={pendingDelete?.name || ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteSupplier(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

export function TransfersView() {
  const {
    transfers,
    addStockTransfer,
    updateStockTransfer,
    updateTransferStatus,
    deleteStockTransfer,
  } = useCatering();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StockTransfer | null>(null);
  const [pendingDelete, setPendingDelete] = useState<StockTransfer | null>(null);
  const [form, setForm] = useState<Omit<StockTransfer, "id">>({
    transferCode: `TRF-2026-${311 + transfers.length}`,
    fromLocation: "MVP Central Mega Kitchen",
    toVenueOrHub: "",
    orderNumber: "GC-2026-1042",
    itemsCount: 150,
    vesselsSummary: "4 Copper Handis, 10 Chafing Dishes, 150 Plates",
    vehicleNumber: "AP 39 GC 1104",
    dispatchedBy: "Karthikeya Varma",
    dispatchTime: "Today",
    returnExpectedTime: "Tomorrow",
    status: "Dispatched",
  });

  const nextStatus: Record<StockTransfer["status"], StockTransfer["status"] | null> = {
    Dispatched: "Delivered at Venue",
    "Delivered at Venue": "Return Pending",
    "Return Pending": "Reconciled",
    Reconciled: null,
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      transferCode: `TRF-2026-${311 + transfers.length}`,
      fromLocation: "MVP Central Mega Kitchen",
      toVenueOrHub: "",
      orderNumber: "GC-2026-1045",
      itemsCount: 150,
      vesselsSummary: "4 Copper Handis, 10 Chafing Dishes, 150 Plates",
      vehicleNumber: "AP 39 GC 1104",
      dispatchedBy: "Karthikeya Varma",
      dispatchTime: "Today",
      returnExpectedTime: "Tomorrow",
      status: "Dispatched",
    });
    setModalOpen(true);
  };

  const openEdit = (tr: StockTransfer) => {
    setEditing(tr);
    setForm({
      transferCode: tr.transferCode,
      fromLocation: tr.fromLocation,
      toVenueOrHub: tr.toVenueOrHub,
      orderNumber: tr.orderNumber,
      itemsCount: tr.itemsCount,
      vesselsSummary: tr.vesselsSummary,
      vehicleNumber: tr.vehicleNumber,
      dispatchedBy: tr.dispatchedBy,
      dispatchTime: tr.dispatchTime,
      returnExpectedTime: tr.returnExpectedTime,
      status: tr.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.toVenueOrHub.trim()) return;
    if (editing) {
      updateStockTransfer({ ...form, id: editing.id });
    } else {
      addStockTransfer({ ...form, id: `tr-${Date.now()}` });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Kitchen-to-Venue Vessel & Stock Transfers
          </h2>
          <p className="text-xs text-slate-500">
            Track outgoing chafing dishes, copper handis, plates & post-event return reconciliation
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-3.5 w-3.5" /> New Stock Transfer
        </button>
      </div>

      <div className="space-y-3">
        {transfers.map((tr) => {
          const next = nextStatus[tr.status];
          return (
            <div
              key={tr.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ArrowLeftRight className="h-4 w-4 text-teal-600" />
                  <span className="text-xs font-bold text-teal-700">{tr.transferCode}</span>
                  <span className="text-xs text-slate-500">• Order {tr.orderNumber}</span>
                  <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                    {tr.vehicleNumber}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {tr.fromLocation} → {tr.toVenueOrHub}
                </div>
                <div className="text-xs text-slate-500">
                  {tr.vesselsSummary} ({tr.itemsCount} units) • By {tr.dispatchedBy}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    tr.status === "Reconciled"
                      ? "bg-emerald-100 text-emerald-800"
                      : tr.status === "Delivered at Venue"
                        ? "bg-sky-100 text-sky-800"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {tr.status}
                </span>

                {next && (
                  <button
                    type="button"
                    onClick={() => updateTransferStatus(tr.id, next)}
                    className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-100"
                  >
                    Mark {next}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openEdit(tr)}
                  aria-label={`Edit transfer ${tr.transferCode}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(tr)}
                  aria-label={`Delete transfer ${tr.transferCode}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Stock Transfer" : "New Stock Transfer"}
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">From Kitchen Hub</label>
            <input
              required
              value={form.fromLocation}
              onChange={(e) => setForm({ ...form, fromLocation: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">To Venue / Hub</label>
            <input
              required
              value={form.toVenueOrHub}
              onChange={(e) => setForm({ ...form, toVenueOrHub: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Order #</label>
            <input
              required
              value={form.orderNumber}
              onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Vehicle Number</label>
            <input
              required
              value={form.vehicleNumber}
              onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Vessels Summary</label>
            <input
              required
              value={form.vesselsSummary}
              onChange={(e) => setForm({ ...form, vesselsSummary: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Total Units</label>
            <input
              type="number"
              min={1}
              value={form.itemsCount}
              onChange={(e) => setForm({ ...form, itemsCount: Number(e.target.value) || 1 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Status</label>
            <select
              aria-label="Stock transfer status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as StockTransfer["status"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Dispatched</option>
              <option>Delivered at Venue</option>
              <option>Return Pending</option>
              <option>Reconciled</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white">
              {editing ? "Save Transfer" : "Create Transfer"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Stock Transfer"
        itemName={pendingDelete?.transferCode || ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteStockTransfer(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
