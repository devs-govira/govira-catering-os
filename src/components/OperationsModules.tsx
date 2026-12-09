"use client";

import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Flame,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Modal } from "@/components/Modal";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";
import { KitchenBranch, ServiceCounter } from "@/types/catering";

export function KitchensView() {
  const {
    activeRole,
    kitchens,
    addKitchenBranch,
    updateKitchenBranch,
    deleteKitchenBranch,
  } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KitchenBranch | null>(null);
  const [pendingDelete, setPendingDelete] = useState<KitchenBranch | null>(null);
  const [form, setForm] = useState<Omit<KitchenBranch, "id">>({
    name: "",
    city: "Visakhapatnam",
    type: "Central Mega Kitchen",
    dailyPlateCapacity: 3000,
    activeOrdersToday: 1,
    headChef: "",
    fssaiLicense: "10124030009999",
    hygieneScore: 98,
    monthlyRevenue: 1200000,
    status: "Operational",
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      city: "Visakhapatnam",
      type: "Satellite Kitchen",
      dailyPlateCapacity: 3000,
      activeOrdersToday: 0,
      headChef: "",
      fssaiLicense: "10124030009999",
      hygieneScore: 98,
      monthlyRevenue: 1000000,
      status: "Operational",
    });
    setModalOpen(true);
  };

  const openEdit = (k: KitchenBranch) => {
    setEditing(k);
    setForm({
      name: k.name,
      city: k.city,
      type: k.type,
      dailyPlateCapacity: k.dailyPlateCapacity,
      activeOrdersToday: k.activeOrdersToday,
      headChef: k.headChef,
      fssaiLicense: k.fssaiLicense,
      hygieneScore: k.hygieneScore,
      monthlyRevenue: k.monthlyRevenue,
      status: k.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateKitchenBranch({
        ...form,
        id: editing.id,
        monthlyRevenue: roleConfig.canEditPricing ? form.monthlyRevenue : editing.monthlyRevenue,
      });
    } else {
      addKitchenBranch({ ...form, id: `k-${Date.now()}` });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Govira Central Kitchens & Banquet Hubs
          </h2>
          <p className="text-xs text-slate-500">
            Production capacities, FSSAI hygiene compliance, and live event load — add, edit, or remove hubs
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800">
            Daily Capacity:{" "}
            {kitchens.reduce((s, k) => s + k.dailyPlateCapacity, 0).toLocaleString("en-IN")} Plates
          </span>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Kitchen Hub
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {kitchens.map((k) => (
          <div
            key={k.id}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-400"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      k.status === "Peak Load"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {k.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEdit(k)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                    aria-label={`Edit ${k.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(k)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${k.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">{k.name}</h3>
                <p className="text-xs text-slate-500">
                  {k.type} • {k.city}
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Head Chef</span>
                <span className="font-semibold text-slate-900">{k.headChef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Daily Capacity</span>
                <span className="font-bold text-teal-700">
                  {k.dailyPlateCapacity.toLocaleString("en-IN")} Plates
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Active Events Today</span>
                <span className="font-semibold text-slate-900">{k.activeOrdersToday}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Hygiene Score</span>
                <span className="flex items-center gap-1 font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" /> {k.hygieneScore}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">FSSAI License</span>
                <span className="font-mono text-[11px] text-slate-600">{k.fssaiLicense}</span>
              </div>
              {canSeeFinancials && (
                <div className="flex justify-between border-t border-slate-200 pt-2">
                  <span className="text-slate-500">Monthly Revenue</span>
                  <span className="font-bold text-teal-700">{formatINR(k.monthlyRevenue)}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Kitchen / Banquet Hub" : "Add Kitchen / Banquet Hub"}
        subtitle="Configure capacity, FSSAI details, and chef lead"
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Hub Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
              placeholder="e.g., Seethammadhara Mega Kitchen"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">City</label>
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Hub Type</label>
            <select
              aria-label="Kitchen hub type"
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as KitchenBranch["type"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Central Mega Kitchen</option>
              <option>Satellite Kitchen</option>
              <option>Partner Banquet Hub</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Head Chef</label>
            <input
              required
              value={form.headChef}
              onChange={(e) => setForm({ ...form, headChef: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Daily Plate Capacity</label>
            <input
              type="number"
              min={100}
              value={form.dailyPlateCapacity}
              onChange={(e) =>
                setForm({ ...form, dailyPlateCapacity: Number(e.target.value) || 100 })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Active Orders Today</label>
            <input
              type="number"
              min={0}
              value={form.activeOrdersToday}
              onChange={(e) => setForm({ ...form, activeOrdersToday: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Status</label>
            <select
              aria-label="Kitchen status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as KitchenBranch["status"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Operational</option>
              <option>Peak Load</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">FSSAI License</label>
            <input
              value={form.fssaiLicense}
              onChange={(e) => setForm({ ...form, fssaiLicense: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Hygiene Score (%)</label>
            <input
              type="number"
              min={50}
              max={100}
              value={form.hygieneScore}
              onChange={(e) => setForm({ ...form, hygieneScore: Number(e.target.value) || 95 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          {roleConfig.canEditPricing && canSeeFinancials && (
            <div className="sm:col-span-2">
              <label className="mb-1 block font-semibold text-slate-700">
                Monthly Revenue Target (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.monthlyRevenue}
                onChange={(e) => setForm({ ...form, monthlyRevenue: Number(e.target.value) || 0 })}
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
              {editing ? "Save Changes" : "Add Kitchen Hub"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Kitchen Hub"
        itemName={pendingDelete?.name || ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteKitchenBranch(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

export function CountersView() {
  const {
    activeRole,
    counters,
    addServiceCounter,
    updateServiceCounter,
    deleteServiceCounter,
  } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceCounter | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ServiceCounter | null>(null);
  const [form, setForm] = useState<Omit<ServiceCounter, "id">>({
    name: "",
    stationType: "Live Chaat",
    staffRequired: 2,
    setupFee: 5000,
    vesselsNeeded: "",
    assignedEvent: "Standby — MVP Hub",
    status: "Standby",
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      stationType: "Live Chaat",
      staffRequired: 2,
      setupFee: 5000,
      vesselsNeeded: "2 Chafing Units + Brass Serving Trays",
      assignedEvent: "Standby — MVP Hub",
      status: "Standby",
    });
    setModalOpen(true);
  };

  const openEdit = (c: ServiceCounter) => {
    setEditing(c);
    setForm({
      name: c.name,
      stationType: c.stationType,
      staffRequired: c.staffRequired,
      setupFee: c.setupFee,
      vesselsNeeded: c.vesselsNeeded,
      assignedEvent: c.assignedEvent,
      status: c.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateServiceCounter({
        ...form,
        id: editing.id,
        setupFee: roleConfig.canEditPricing ? form.setupFee : editing.setupFee,
      });
    } else {
      addServiceCounter({
        ...form,
        id: `cnt-${Date.now()}`,
        setupFee: roleConfig.canEditPricing ? form.setupFee : 5000,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Live Service & Specialty Counters
          </h2>
          <p className="text-xs text-slate-500">
            Mobile live food stations deployed across banquet halls & outdoor lawns — add, edit, or reassign
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-3.5 w-3.5" /> Add Service Counter
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {counters.map((c) => (
          <div
            key={c.id}
            className="flex flex-col justify-between space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-400"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                  <Flame className="h-3.5 w-3.5 text-amber-500" />
                  {c.stationType}
                </span>
                <div className="flex items-center gap-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      c.status === "Active at Event"
                        ? "bg-emerald-100 text-emerald-800"
                        : c.status === "Standby"
                          ? "bg-sky-100 text-sky-800"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {c.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                    aria-label={`Edit ${c.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(c)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${c.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-bold text-slate-900">{c.name}</h3>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="flex items-center gap-1 text-slate-500">
                  <Users className="h-3.5 w-3.5" /> Crew Needed
                </span>
                <span className="font-bold text-slate-900">{c.staffRequired} Chefs</span>
              </div>
              <div className="text-slate-600">
                <span className="text-slate-500">Vessels Setup: </span>
                {c.vesselsNeeded}
              </div>
              <div className="flex items-center gap-1.5 font-medium text-teal-700">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{c.assignedEvent}</span>
              </div>
              {canSeeFinancials && (
                <div className="flex justify-between border-t border-slate-200 pt-2">
                  <span className="text-slate-500">Counter Setup Fee</span>
                  <span className="flex items-center gap-1 font-bold text-amber-700">
                    <Sparkles className="h-3 w-3" /> {formatINR(c.setupFee)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Service Counter" : "Add Live Service Counter"}
        subtitle="Configure live food station equipment, crew count & assignment"
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Counter Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
              placeholder="e.g., Live Dosa & Pesarattu Tiffin Bar"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Station Type</label>
            <select
              aria-label="Counter station type"
              value={form.stationType}
              onChange={(e) =>
                setForm({ ...form, stationType: e.target.value as ServiceCounter["stationType"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Live Chaat</option>
              <option>Tandoor & Kebabs</option>
              <option>Royal Biryani Handi</option>
              <option>South Indian Tiffin</option>
              <option>Mocktail & Beverage</option>
              <option>Artisan Desserts</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Status</label>
            <select
              aria-label="Counter status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as ServiceCounter["status"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Standby</option>
              <option>Active at Event</option>
              <option>Cleaning</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Crew Needed (Chefs)</label>
            <input
              type="number"
              min={1}
              value={form.staffRequired}
              onChange={(e) => setForm({ ...form, staffRequired: Number(e.target.value) || 1 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          {roleConfig.canEditPricing && canSeeFinancials && (
            <div>
              <label className="mb-1 block font-semibold text-slate-700">Setup Fee (₹)</label>
              <input
                type="number"
                min={0}
                value={form.setupFee}
                onChange={(e) => setForm({ ...form, setupFee: Number(e.target.value) || 0 })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">
              Vessels & Setup Required
            </label>
            <input
              required
              value={form.vesselsNeeded}
              onChange={(e) => setForm({ ...form, vesselsNeeded: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">
              Assigned Event / Location
            </label>
            <input
              required
              value={form.assignedEvent}
              onChange={(e) => setForm({ ...form, assignedEvent: e.target.value })}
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
              {editing ? "Save Changes" : "Add Counter"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Service Counter"
        itemName={pendingDelete?.name || ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteServiceCounter(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
