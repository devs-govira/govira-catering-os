"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  X,
} from "lucide-react";
import { CheckoutInput, useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";

export function CheckoutModal() {
  const {
    activeRole,
    isCheckoutOpen,
    setIsCheckoutOpen,
    lastConfirmedOrder,
    setLastConfirmedOrder,
    cartPackages,
    totalCartPlates,
    totalPeopleInvolved,
    logistics,
    pricingBreakdown,
    kitchens,
    placeOrder,
  } = useCatering();

  const roleConfig = ROLE_CONFIGS[activeRole];
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [form, setForm] = useState<CheckoutInput>({
    clientName: "Kiran Kumar & Family",
    clientPhone: "+91 98481 77550",
    eventDate: "2026-12-15",
    mealSlot: "Dinner",
    eventType: "Wedding & Reception",
    venueName: "Radisson Blu Resort Banquet",
    venueAddress: "Rushikonda Beach Road, Visakhapatnam",
    kitchenBranch: kitchens[0]?.name || "MVP Central Mega Kitchen",
    promoCode: "GOVIRA10",
    paymentPlan: "40% Booking Advance",
    paymentMethod: "UPI / QR",
  });

  const handleCloseCheckout = () => {
    setIsCheckoutOpen(false);
    setStep(1);
  };

  if (!isCheckoutOpen && !lastConfirmedOrder) return null;

  const promoSavings =
    form.promoCode.trim().toUpperCase() === "GOVIRA10"
      ? Math.round(pricingBreakdown.menuSubtotal * 0.1)
      : 0;
  const finalTaxable = Math.max(
    0,
    pricingBreakdown.menuSubtotal +
      pricingBreakdown.crewCost +
      pricingBreakdown.transportCost +
      pricingBreakdown.vesselRentalCost -
      promoSavings
  );
  const finalGst = Math.round(finalTaxable * 0.05);
  const finalGrandTotal = finalTaxable + finalGst;
  const payableNow =
    form.paymentPlan === "Full Payment"
      ? finalGrandTotal
      : form.paymentPlan === "40% Booking Advance"
        ? Math.round(finalGrandTotal * 0.4)
        : 0;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    placeOrder(form);
    setStep(1);
  };

  // Show Order Confirmed Receipt
  if (lastConfirmedOrder) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-teal-500/40 bg-[#0B1120] p-6 shadow-2xl">
          <div className="flex items-start justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  Catering Order Confirmed!
                </h2>
                <p className="text-xs text-teal-300">
                  Order #{lastConfirmedOrder.orderNumber} • Dispatched to Kitchen, Fleet & Vessel Logs
                </p>
              </div>
            </div>
            <button
              onClick={() => setLastConfirmedOrder(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-4 space-y-1.5">
              <div className="text-[11px] font-bold uppercase text-slate-400">Event & Venue</div>
              <div className="text-sm font-bold text-white">{lastConfirmedOrder.clientName}</div>
              <div className="text-slate-300">{lastConfirmedOrder.eventType} • {lastConfirmedOrder.mealSlot}</div>
              <div className="text-slate-400">{lastConfirmedOrder.eventDate}</div>
              <div className="text-slate-400">{lastConfirmedOrder.venueName}</div>
              <div className="text-teal-400">Hub: {lastConfirmedOrder.kitchenBranch}</div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-4 space-y-1.5">
              <div className="text-[11px] font-bold uppercase text-slate-400">Operations Allocated</div>
              <div className="flex justify-between text-slate-300">
                <span>Total Plates:</span>
                <strong className="text-white">{lastConfirmedOrder.totalPlates}</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>People Involved:</span>
                <strong className="text-white">{lastConfirmedOrder.totalPeopleInvolved} Staff</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Transport Vehicles:</span>
                <strong className="text-white">{lastConfirmedOrder.vehicleIds.length} Vans</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Vessels Booked:</span>
                <strong className="text-white">
                  {lastConfirmedOrder.vessels.reduce((s, v) => s + v.quantity, 0)} Units
                </strong>
              </div>
            </div>
          </div>

          {roleConfig.canViewRevenue && (
            <div className="mt-4 rounded-xl border border-teal-500/30 bg-teal-950/20 p-4 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Grand Total (incl. 5% GST)</span>
                <strong className="text-white">{formatINR(lastConfirmedOrder.grandTotal)}</strong>
              </div>
              <div className="mt-1 flex justify-between text-slate-300">
                <span>Paid Now ({lastConfirmedOrder.paymentMethod})</span>
                <strong className="text-emerald-400">{formatINR(lastConfirmedOrder.amountPaid)}</strong>
              </div>
              <div className="mt-1 flex justify-between text-slate-400">
                <span>Balance Due</span>
                <span>
                  {formatINR(lastConfirmedOrder.grandTotal - lastConfirmedOrder.amountPaid)}
                </span>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              Print Event Manifest
            </button>
            <button
              onClick={() => setLastConfirmedOrder(null)}
              className="rounded-xl bg-teal-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
            >
              Done & Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-800 bg-[#0B1120] shadow-2xl">
        {/* Top Checkout Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-white">
              Govira Catering Checkout ({cartPackages.length} Packages • {totalCartPlates} Plates)
            </h2>
            <div className="mt-1 flex items-center gap-3 text-xs">
              <span className={step === 1 ? "font-bold text-teal-400" : "text-slate-500"}>
                1. Event & Venue
              </span>
              <span className="text-slate-600">→</span>
              <span className={step === 2 ? "font-bold text-teal-400" : "text-slate-500"}>
                2. Crew, Fleet & Vessels
              </span>
              <span className="text-slate-600">→</span>
              <span className={step === 3 ? "font-bold text-teal-400" : "text-slate-500"}>
                3. Payment & Confirm
              </span>
            </div>
          </div>
          <button
            onClick={handleCloseCheckout}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-6">
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Client / Host Name
                </label>
                <input
                  required
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Phone Number
                </label>
                <input
                  required
                  value={form.clientPhone}
                  onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Event Type
                </label>
                <select
                  value={form.eventType}
                  onChange={(e) =>
                    setForm({ ...form, eventType: e.target.value as CheckoutInput["eventType"] })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                >
                  <option>Wedding & Reception</option>
                  <option>Corporate Gala</option>
                  <option>Birthday & Private</option>
                  <option>Housewarming</option>
                  <option>Festival Feast</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Meal Slot
                  </label>
                  <select
                    value={form.mealSlot}
                    onChange={(e) =>
                      setForm({ ...form, mealSlot: e.target.value as CheckoutInput["mealSlot"] })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                  >
                    <option>Breakfast</option>
                    <option>Lunch</option>
                    <option>High Tea</option>
                    <option>Dinner</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Venue / Function Hall Name
                </label>
                <input
                  required
                  value={form.venueName}
                  onChange={(e) => setForm({ ...form, venueName: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Dispatching Kitchen Hub
                </label>
                <select
                  value={form.kitchenBranch}
                  onChange={(e) => setForm({ ...form, kitchenBranch: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                >
                  {kitchens.map((k) => (
                    <option key={k.id}>{k.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Venue Full Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                  <input
                    required
                    value={form.venueAddress}
                    onChange={(e) => setForm({ ...form, venueAddress: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-4">
                  <div className="flex items-center gap-2 font-bold text-white">
                    <Users className="h-4 w-4 text-amber-400" />
                    People Involved ({totalPeopleInvolved})
                  </div>
                  <ul className="mt-2 space-y-1 text-slate-300">
                    {logistics.crew.map((c) => (
                      <li key={c.roleId} className="flex justify-between">
                        <span>{c.roleName}</span>
                        <strong>×{c.count}</strong>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-4">
                  <div className="flex items-center gap-2 font-bold text-white">
                    <Truck className="h-4 w-4 text-sky-400" />
                    Transport ({logistics.selectedVehicleIds.length} Vans)
                  </div>
                  <p className="mt-2 text-slate-300">
                    Distance: <strong>{logistics.estimatedDistanceKm} km</strong> round-trip
                  </p>
                  <p className="mt-1 text-slate-400">
                    Insulated hot haul + vessel transport reserved upon confirmation.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-4">
                  <div className="flex items-center gap-2 font-bold text-white">
                    <Sparkles className="h-4 w-4 text-teal-400" />
                    Vessels & Tableware
                  </div>
                  <ul className="mt-2 space-y-1 text-slate-300">
                    {logistics.selectedVessels
                      .filter((v) => v.quantity > 0)
                      .map((v) => (
                        <li key={v.vesselId} className="flex justify-between gap-2">
                          <span className="truncate">{v.name}</span>
                          <strong>{v.quantity}</strong>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0F172A] p-4">
                <div>
                  <div className="text-xs font-bold text-white">Promo / Corporate Code</div>
                  <div className="text-[11px] text-slate-400">
                    Try <code className="text-teal-300">GOVIRA10</code> for 10% menu discount
                  </div>
                </div>
                <input
                  value={form.promoCode}
                  onChange={(e) => setForm({ ...form, promoCode: e.target.value })}
                  placeholder="Enter code"
                  className="w-36 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold uppercase text-teal-300"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-bold text-white">
                    Choose Payment Plan
                  </label>
                  <div className="space-y-2">
                    {(["40% Booking Advance", "Full Payment", "Corporate Net-15"] as const).map(
                      (plan) => (
                        <button
                          type="button"
                          key={plan}
                          onClick={() => setForm({ ...form, paymentPlan: plan })}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                            form.paymentPlan === plan
                              ? "border-teal-500 bg-teal-500/15 text-teal-300"
                              : "border-slate-800 bg-[#0F172A] text-slate-300"
                          }`}
                        >
                          <span>{plan}</span>
                          {roleConfig.canViewRevenue && (
                            <span>
                              {plan === "Full Payment"
                                ? formatINR(finalGrandTotal)
                                : plan === "40% Booking Advance"
                                  ? formatINR(Math.round(finalGrandTotal * 0.4))
                                  : "₹0 today"}
                            </span>
                          )}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-white">Payment Method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["UPI / QR", "Corporate Card", "NetBanking", "Cash"] as const).map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setForm({ ...form, paymentMethod: m })}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                          form.paymentMethod === m
                            ? "border-amber-400 bg-amber-500/15 text-amber-300"
                            : "border-slate-800 bg-[#0F172A] text-slate-300"
                        }`}
                      >
                        {m === "UPI / QR" ? (
                          <QrCode className="h-3.5 w-3.5" />
                        ) : (
                          <CreditCard className="h-3.5 w-3.5" />
                        )}
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-teal-500/30 bg-[#0F172A] p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-white">
                  <ShieldCheck className="h-4 w-4 text-teal-400" />
                  Final Payment Summary
                </div>
                {roleConfig.canViewRevenue ? (
                  <>
                    <div className="flex justify-between text-slate-400">
                      <span>Menu ({totalCartPlates} plates)</span>
                      <span>{formatINR(pricingBreakdown.menuSubtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Crew + Transport + Vessels</span>
                      <span>
                        {formatINR(
                          pricingBreakdown.crewCost +
                            pricingBreakdown.transportCost +
                            pricingBreakdown.vesselRentalCost
                        )}
                      </span>
                    </div>
                    {promoSavings > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Promo (GOVIRA10)</span>
                        <span>-{formatINR(promoSavings)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-400">
                      <span>GST (5%)</span>
                      <span>{formatINR(finalGst)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-extrabold text-white">
                      <span>Grand Total</span>
                      <span>{formatINR(finalGrandTotal)}</span>
                    </div>
                    <div className="mt-2 rounded-xl bg-teal-500/15 p-3 flex justify-between items-center">
                      <span className="font-bold text-teal-200">Payable Now</span>
                      <span className="text-lg font-extrabold text-teal-300">
                        {formatINR(payableNow)}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-slate-400">
                    Order will be logged for kitchen prep, crew assignment, and fleet dispatch.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-between border-t border-slate-800 pt-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                ← Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                className="rounded-xl bg-teal-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
              >
                Continue →
              </button>
            ) : (
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg hover:brightness-110"
              >
                Confirm & Pay Catering Order
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
