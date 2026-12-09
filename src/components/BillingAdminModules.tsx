"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Check,
  Fuel,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";
import {
  CashSettlement,
  CateringOrder,
  StaffMember,
  TransportVehicle,
} from "@/types/catering";

export function SalesView() {
  const { orders, updateOrder, updateOrderStatus, deleteOrder } = useCatering();

  const totalRev = orders.reduce((s, o) => s + o.grandTotal, 0);
  const totalProfit = orders.reduce((s, o) => s + o.estimatedProfit, 0);

  const [editing, setEditing] = useState<CateringOrder | null>(null);
  const [editForm, setEditForm] = useState({
    clientName: "",
    clientPhone: "",
    eventDate: "",
    venueName: "",
    totalPlates: 100,
    amountPaid: 0,
    grandTotal: 0,
    status: "Confirmed" as CateringOrder["status"],
  });

  const openEdit = (o: CateringOrder) => {
    setEditing(o);
    setEditForm({
      clientName: o.clientName,
      clientPhone: o.clientPhone,
      eventDate: o.eventDate,
      venueName: o.venueName,
      totalPlates: o.totalPlates,
      amountPaid: o.amountPaid,
      grandTotal: o.grandTotal,
      status: o.status,
    });
  };

  const handleSaveOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateOrder({
      ...editing,
      clientName: editForm.clientName,
      clientPhone: editForm.clientPhone,
      eventDate: editForm.eventDate,
      venueName: editForm.venueName,
      totalPlates: editForm.totalPlates,
      amountPaid: editForm.amountPaid,
      grandTotal: editForm.grandTotal,
      status: editForm.status,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">Total Booked Revenue</div>
          <div className="mt-1 text-2xl font-extrabold text-teal-700">{formatINR(totalRev)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">Estimated Net Profit</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700">{formatINR(totalProfit)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">Average Order Value</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            {formatINR(orders.length > 0 ? Math.round(totalRev / orders.length) : 0)}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <th className="p-4 font-semibold">Order #</th>
              <th className="p-4 font-semibold">Client & Venue</th>
              <th className="p-4 font-semibold">Plates / Crew</th>
              <th className="p-4 font-semibold">Grand Total</th>
              <th className="p-4 font-semibold">Paid / Balance</th>
              <th className="p-4 font-semibold">Profit</th>
              <th className="p-4 font-semibold">Stage & Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50">
                <td className="p-4 font-bold text-teal-700">{o.orderNumber}</td>
                <td className="p-4">
                  <div className="font-bold text-slate-900">{o.clientName}</div>
                  <div className="text-[11px] text-slate-500">
                    {o.eventDate} ({o.mealSlot}) • {o.venueName}
                  </div>
                </td>
                <td className="p-4 text-slate-700">
                  {o.totalPlates} pl • {o.totalPeopleInvolved} crew
                </td>
                <td className="p-4 font-bold text-slate-900">{formatINR(o.grandTotal)}</td>
                <td className="p-4">
                  <div className="font-semibold text-emerald-700">{formatINR(o.amountPaid)}</div>
                  <div className="text-[11px] text-amber-700">
                    Due: {formatINR(Math.max(0, o.grandTotal - o.amountPaid))}
                  </div>
                </td>
                <td className="p-4 font-bold text-teal-700">{formatINR(o.estimatedProfit)}</td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5">
                    <select
                      value={o.status}
                      onChange={(e) =>
                        updateOrderStatus(o.id, e.target.value as CateringOrder["status"])
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-teal-700"
                    >
                      <option>Confirmed</option>
                      <option>Prepping in Kitchen</option>
                      <option>Dispatched</option>
                      <option>Live Serving</option>
                      <option>Completed</option>
                    </select>
                    <button
                      onClick={() => openEdit(o)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                      title="Edit order"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteOrder(o.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete order"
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
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit Order ${editing.orderNumber}` : "Edit Order"}
      >
        <form onSubmit={handleSaveOrder} className="grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Client Name</label>
            <input
              required
              value={editForm.clientName}
              onChange={(e) => setEditForm({ ...editForm, clientName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Phone</label>
            <input
              required
              value={editForm.clientPhone}
              onChange={(e) => setEditForm({ ...editForm, clientPhone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Event Date</label>
            <input
              type="date"
              required
              value={editForm.eventDate}
              onChange={(e) => setEditForm({ ...editForm, eventDate: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Venue Name</label>
            <input
              required
              value={editForm.venueName}
              onChange={(e) => setEditForm({ ...editForm, venueName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Total Plates</label>
            <input
              type="number"
              min={1}
              value={editForm.totalPlates}
              onChange={(e) =>
                setEditForm({ ...editForm, totalPlates: Number(e.target.value) || 1 })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Amount Paid (₹)</label>
            <input
              type="number"
              min={0}
              value={editForm.amountPaid}
              onChange={(e) =>
                setEditForm({ ...editForm, amountPaid: Number(e.target.value) || 0 })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white"
            >
              Save Order Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function CashView() {
  const { settlements, addCashSettlement, toggleSettlementStatus, deleteCashSettlement } =
    useCatering();
  const totalSettled = settlements.reduce((s, c) => s + c.amount, 0);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<CashSettlement, "id">>({
    orderNumber: "GC-2026-1042",
    clientName: "",
    date: new Date().toISOString().slice(0, 10),
    type: "Balance Settlement",
    method: "UPI / QR",
    amount: 50000,
    receivedBy: "Nandakumar Reddy (Super Admin)",
    status: "Settled",
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName.trim()) return;
    addCashSettlement({ ...form, id: `cs-${Date.now()}` });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Settled Cash, UPI & Bank Receipts</div>
            <div className="text-2xl font-extrabold text-teal-700">{formatINR(totalSettled)}</div>
          </div>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-3.5 w-3.5" /> Record Payment
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <th className="p-4 font-semibold">Order #</th>
              <th className="p-4 font-semibold">Client</th>
              <th className="p-4 font-semibold">Type</th>
              <th className="p-4 font-semibold">Method</th>
              <th className="p-4 font-semibold">Received By</th>
              <th className="p-4 font-semibold">Amount</th>
              <th className="p-4 font-semibold">Status & Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {settlements.map((cs) => (
              <tr key={cs.id} className="hover:bg-slate-50">
                <td className="p-4 font-bold text-teal-700">{cs.orderNumber}</td>
                <td className="p-4 font-semibold text-slate-900">{cs.clientName}</td>
                <td className="p-4 text-slate-700">{cs.type}</td>
                <td className="p-4 text-slate-700">{cs.method}</td>
                <td className="p-4 text-slate-500">{cs.receivedBy}</td>
                <td className="p-4 font-bold text-emerald-700">{formatINR(cs.amount)}</td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleSettlementStatus(cs.id)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        cs.status === "Settled"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {cs.status}
                    </button>
                    <button
                      onClick={() => deleteCashSettlement(cs.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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
        title="Record Cash / UPI / Bank Settlement"
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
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
            <label className="mb-1 block font-semibold text-slate-700">Client Name</label>
            <input
              required
              value={form.clientName}
              onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Payment Type</label>
            <select
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as CashSettlement["type"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>40% Advance</option>
              <option>Balance Settlement</option>
              <option>Full Payment</option>
              <option>Corporate Invoice</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Method</label>
            <select
              value={form.method}
              onChange={(e) =>
                setForm({ ...form, method: e.target.value as CashSettlement["method"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>UPI / QR</option>
              <option>Cash</option>
              <option>NEFT / NetBanking</option>
              <option>Card</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Amount (₹)</label>
            <input
              type="number"
              min={1}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) || 1 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Received By</label>
            <input
              required
              value={form.receivedBy}
              onChange={(e) => setForm({ ...form, receivedBy: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white"
            >
              Save Settlement
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function TransportView() {
  const { activeRole, vehicles, addVehicle, updateVehicle, deleteVehicle, orders } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TransportVehicle | null>(null);
  const [form, setForm] = useState<Omit<TransportVehicle, "id">>({
    name: "",
    vehicleNumber: "AP 39 GC ",
    type: "Insulated Food Van",
    plateCapacity: 500,
    baseFee: 2500,
    perKmRate: 35,
    driverName: "",
    driverPhone: "+91 ",
    status: "Ready at Hub",
    fuelLevelPercent: 90,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      vehicleNumber: "AP 39 GC ",
      type: "Insulated Food Van",
      plateCapacity: 500,
      baseFee: 2500,
      perKmRate: 35,
      driverName: "",
      driverPhone: "+91 ",
      status: "Ready at Hub",
      fuelLevelPercent: 90,
    });
    setModalOpen(true);
  };

  const openEdit = (v: TransportVehicle) => {
    setEditing(v);
    setForm({
      name: v.name,
      vehicleNumber: v.vehicleNumber,
      type: v.type,
      plateCapacity: v.plateCapacity,
      baseFee: v.baseFee,
      perKmRate: v.perKmRate,
      driverName: v.driverName,
      driverPhone: v.driverPhone,
      status: v.status,
      fuelLevelPercent: v.fuelLevelPercent,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateVehicle({ ...form, id: editing.id });
    } else {
      addVehicle({ ...form, id: `veh-${Date.now()}` });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Catering Transport Fleet & Event Shift Logistics
          </h2>
          <p className="text-xs text-slate-500">
            Add, edit, or reassign insulated food vans, chilled trucks & vessel tempos
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-3.5 w-3.5" /> Add Vehicle
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Truck className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-1">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    v.status === "Ready at Hub"
                      ? "bg-emerald-100 text-emerald-800"
                      : v.status === "En Route"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-sky-100 text-sky-800"
                  }`}
                >
                  {v.status}
                </span>
                <button
                  onClick={() => openEdit(v)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteVehicle(v.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">{v.name}</h3>
              <p className="text-xs text-slate-500">
                {v.vehicleNumber} • {v.type}
              </p>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Plate Capacity</span>
                <span className="font-bold text-slate-900">{v.plateCapacity} Plates</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Driver</span>
                <span className="font-medium text-slate-800">{v.driverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1 text-slate-500">
                  <Fuel className="h-3.5 w-3.5" /> Fuel Level
                </span>
                <span className="font-bold text-emerald-700">{v.fuelLevelPercent}%</span>
              </div>
              {roleConfig.canViewRevenue && (
                <div className="flex justify-between border-t border-slate-200 pt-1.5">
                  <span className="text-slate-500">Tariff</span>
                  <span className="font-bold text-teal-700">
                    {formatINR(v.baseFee)} + ₹{v.perKmRate}/km
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Upcoming Shift Assignments */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Active Event Dispatch & Shift Schedule
        </h3>
        <div className="space-y-2.5">
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
            >
              <div>
                <span className="font-bold text-teal-700">{o.orderNumber}</span>
                <span className="mx-2 text-slate-400">•</span>
                <span className="font-bold text-slate-900">{o.clientName}</span>
                <div className="text-[11px] text-slate-500">
                  {o.eventDate} ({o.mealSlot}) → {o.venueName} ({o.distanceKm} km)
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 font-semibold text-sky-800">
                  {o.vehicleIds.length} Vans Assigned
                </span>
                <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                  {o.totalPeopleInvolved} Crew Shift
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Fleet Vehicle" : "Add Fleet Vehicle"}
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Vehicle Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Registration #</label>
            <input
              required
              value={form.vehicleNumber}
              onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Vehicle Type</label>
            <select
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as TransportVehicle["type"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Insulated Food Van</option>
              <option>Refrigerated Truck</option>
              <option>Vessel & Staff Tempo</option>
              <option>VIP Executive Van</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as TransportVehicle["status"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Ready at Hub</option>
              <option>En Route</option>
              <option>At Venue</option>
              <option>Maintenance</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Plate Capacity</label>
            <input
              type="number"
              min={50}
              value={form.plateCapacity}
              onChange={(e) => setForm({ ...form, plateCapacity: Number(e.target.value) || 100 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Driver Name</label>
            <input
              required
              value={form.driverName}
              onChange={(e) => setForm({ ...form, driverName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Base Fee (₹)</label>
            <input
              type="number"
              min={0}
              value={form.baseFee}
              onChange={(e) => setForm({ ...form, baseFee: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Rate per Km (₹)</label>
            <input
              type="number"
              min={0}
              value={form.perKmRate}
              onChange={(e) => setForm({ ...form, perKmRate: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white"
            >
              {editing ? "Save Vehicle" : "Add Vehicle"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function StaffView() {
  const { activeRole, staff, addStaffMember, updateStaffMember, deleteStaffMember } =
    useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];
  const [roleFilter, setRoleFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [form, setForm] = useState<Omit<StaffMember, "id">>({
    name: "",
    role: "Buffet Server",
    kitchenBranch: "MVP Central Mega Kitchen",
    phone: "+91 ",
    status: "Available",
    shiftSlot: "Dinner Service (17:00 - 23:30)",
    eventsCompleted: 10,
    rating: 4.8,
    perEventPay: 1000,
  });

  const roles = [
    "All",
    "Head Chef",
    "Sous Chef",
    "Event Captain",
    "Buffet Server",
    "Live Counter Chef",
    "Cleaner & Utility",
    "Fleet Driver",
  ];
  const filtered = staff.filter((s) => roleFilter === "All" || s.role === roleFilter);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      role: "Buffet Server",
      kitchenBranch: "MVP Central Mega Kitchen",
      phone: "+91 ",
      status: "Available",
      shiftSlot: "Dinner Service (17:00 - 23:30)",
      eventsCompleted: 10,
      rating: 4.8,
      perEventPay: 1000,
    });
    setModalOpen(true);
  };

  const openEdit = (s: StaffMember) => {
    setEditing(s);
    setForm({
      name: s.name,
      role: s.role,
      kitchenBranch: s.kitchenBranch,
      phone: s.phone,
      status: s.status,
      shiftSlot: s.shiftSlot,
      eventsCompleted: s.eventsCompleted,
      rating: s.rating,
      perEventPay: s.perEventPay,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateStaffMember({ ...form, id: editing.id });
    } else {
      addStaffMember({ ...form, id: `st-${Date.now()}` });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Catering Staff, Chefs & Event Crew
          </h2>
          <p className="text-xs text-slate-500">
            Add, edit, or manage people involved across kitchen production, service & transport
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-3.5 w-3.5" /> Add Staff Member
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {roles.map((r) => (
          <button
            key={r}
            onClick={() => setRoleFilter(r)}
            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
              roleFilter === r
                ? "bg-teal-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{s.name}</h3>
                  <p className="text-xs font-medium text-teal-700">{s.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    s.status === "Available"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {s.status}
                </span>
                <button
                  onClick={() => openEdit(s)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteStaffMember(s.id)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <div>Hub: {s.kitchenBranch}</div>
              <div>Shift: {s.shiftSlot}</div>
              <div className="flex items-center justify-between pt-1">
                <span className="flex items-center gap-1 text-slate-500">
                  <Phone className="h-3 w-3 text-teal-600" /> {s.phone}
                </span>
                {roleConfig.canViewRevenue && (
                  <span className="font-bold text-teal-700">{formatINR(s.perEventPay)}/event</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Staff Member" : "Add Staff Member"}
      >
        <form onSubmit={handleSave} className="grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Full Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as StaffMember["role"] })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Head Chef</option>
              <option>Sous Chef</option>
              <option>Event Captain</option>
              <option>Buffet Server</option>
              <option>Live Counter Chef</option>
              <option>Cleaner & Utility</option>
              <option>Fleet Driver</option>
            </select>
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
            <label className="mb-1 block font-semibold text-slate-700">Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as StaffMember["status"] })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            >
              <option>Available</option>
              <option>On Event Duty</option>
              <option>Off Shift</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Kitchen Hub</label>
            <input
              value={form.kitchenBranch}
              onChange={(e) => setForm({ ...form, kitchenBranch: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">Per Event Pay (₹)</label>
            <input
              type="number"
              min={0}
              value={form.perEventPay}
              onChange={(e) => setForm({ ...form, perEventPay: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Shift Slot</label>
            <input
              value={form.shiftSlot}
              onChange={(e) => setForm({ ...form, shiftSlot: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2 font-bold text-white"
            >
              {editing ? "Save Staff" : "Add Staff"}
            </button>
          </div>
        </form>
      </Modal>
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
        <h2 className="text-base font-bold text-slate-900">
          {roleConfig.canViewRevenue
            ? "Executive Financial & Catering Performance Reports"
            : "Operational Efficiency & Dispatch Reports"}
        </h2>
        <p className="text-xs text-slate-500">
          {roleConfig.canViewRevenue
            ? "Full revenue, GST, margin & unit economics report for Super Admin"
            : "Scoped operational metrics (financial revenue & margin columns hidden by RBAC)"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">Total Plates Served / Booked</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            {totalPlates.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">Total Crew Deployments</div>
          <div className="mt-1 text-2xl font-extrabold text-sky-700">{totalCrew} Shifts</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">
            {roleConfig.canViewRevenue ? "Gross Catering Revenue" : "Vessel Fleet Utilization"}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-teal-700">
            {roleConfig.canViewRevenue
              ? formatINR(totalRevenue)
              : `${Math.round(
                  (vessels.reduce((s, v) => s + v.inUseAtEvents, 0) /
                    Math.max(1, vessels.reduce((s, v) => s + v.totalStock, 0))) *
                    100
                )}% Active`}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">
            {roleConfig.canViewRevenue ? "Net Operating Profit" : "On-Time Dispatch SLA"}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700">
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
    },
    {
      title: "Vessel & Crockery Loss Watch",
      impact: `${damagedCount} units in repair`,
      detail:
        "Bone China Banquet Plates show highest breakage (65 units). Enforce post-event Sub-Admin 2 reconciliation within 4 hours of venue pack-up.",
    },
    {
      title: "Peak Wedding Week Capacity Forecast (Dec 14 – Dec 22)",
      impact: "88% Kitchen Load Projected",
      detail: `Current pipeline sits at ${formatINR(totalRevenue)}. MVP Central Mega Kitchen should pre-stage 20 extra Chafing Dishes and lock 12 backup Buffet Servers.`,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 to-white p-5 shadow-sm">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Govira Owner Intelligence (Super Admin AI)
          </h2>
          <p className="text-xs text-slate-600">
            Automated profit margin optimization, vessel leakage audits, and catering demand forecasting
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {insights.map((ins) => (
          <div
            key={ins.title}
            className="flex flex-col justify-between space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700">
                <TrendingUp className="h-3 w-3" /> {ins.impact}
              </span>
              <h3 className="text-sm font-bold text-slate-900">{ins.title}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{ins.detail}</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Govira CateringOS Settings & RBAC Matrix
          </h2>
          <p className="text-xs text-slate-500">
            Role-Based Access Control separating Owner (A-to-Z) from Sub-Admin 1 & Sub-Admin 2
          </p>
        </div>
        <button
          onClick={() => {
            resetDemoData();
            setResetDone(true);
            setTimeout(() => setResetDone(false), 3000);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {resetDone ? "Demo Data Reset!" : "Reset Demo Data"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <th className="p-4 font-semibold">Module / Capability</th>
              <th className="p-4 font-semibold text-teal-700">Super Admin (Owner)</th>
              <th className="p-4 font-semibold text-amber-700">Sub-Admin 1 (Kitchen)</th>
              <th className="p-4 font-semibold text-sky-700">Sub-Admin 2 (Logistics)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {matrix.map((row) => (
              <tr key={row.feature} className="hover:bg-slate-50">
                <td className="p-4 font-semibold text-slate-900">{row.feature}</td>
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

      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 shadow-sm">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          Powered by Govira Technologies (govira.tech)
        </div>
        <p className="mt-1 text-slate-500">
          Built for Govira Catering • Visakhapatnam • GSTIN: 37AABCG8821K1Z9 • Deployment-ready for GitHub & Vercel.
        </p>
      </div>
    </div>
  );
}

function AccessPill({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
      <Check className="h-3 w-3" /> Allowed
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
      Hidden
    </span>
  );
}
