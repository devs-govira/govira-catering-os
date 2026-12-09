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

  if (lastConfirmedOrder) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Catering Order Confirmed!
                </h2>
                <p className="text-xs font-semibold text-teal-700">
                  Order #{lastConfirmedOrder.orderNumber} • Synced to Kitchen, Fleet & Vessel Logs
                </p>
              </div>
            </div>
            <button
              onClick={() => setLastConfirmedOrder(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 text-xs sm:grid-cols-2">
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Event & Venue</div>
              <div className="text-sm font-bold text-slate-900">{lastConfirmedOrder.clientName}</div>
              <div className="text-slate-700">
                {lastConfirmedOrder.eventType} • {lastConfirmedOrder.mealSlot}
              </div>
              <div className="text-slate-500">{lastConfirmedOrder.eventDate}</div>
              <div className="text-slate-500">{lastConfirmedOrder.venueName}</div>
              <div className="font-semibold text-teal-700">
                Hub: {lastConfirmedOrder.kitchenBranch}
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Operations Allocated</div>
              <div className="flex justify-between text-slate-600">
                <span>Total Plates:</span>
                <strong className="text-slate-900">{lastConfirmedOrder.totalPlates}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>People Involved:</span>
                <strong className="text-slate-900">{lastConfirmedOrder.totalPeopleInvolved} Staff</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Transport Vehicles:</span>
                <strong className="text-slate-900">{lastConfirmedOrder.vehicleIds.length} Vans</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Vessels Booked:</span>
                <strong className="text-slate-900">
                  {lastConfirmedOrder.vessels.reduce((s, v) => s + v.quantity, 0)} Units
                </strong>
              </div>
            </div>
          </div>

          {roleConfig.canViewRevenue && (
            <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4 text-xs">
              <div className="flex justify-between text-slate-700">
                <span>Grand Total (incl. 5% GST)</span>
                <strong className="text-slate-900">{formatINR(lastConfirmedOrder.grandTotal)}</strong>
              </div>
              <div className="mt-1 flex justify-between text-slate-700">
                <span>Paid Now ({lastConfirmedOrder.paymentMethod})</span>
                <strong className="text-emerald-700">{formatINR(lastConfirmedOrder.amountPaid)}</strong>
              </div>
              <div className="mt-1 flex justify-between text-slate-500">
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
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              Print Event Manifest
            </button>
            <button
              onClick={() => setLastConfirmedOrder(null)}
              className="rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
            >
              Done & Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Checkout Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Govira Catering Checkout ({cartPackages.length} Packages • {totalCartPlates} Plates)
            </h2>
            <div className="mt-1 flex items-center gap-3 text-xs">
              <span className={step === 1 ? "font-bold text-teal-700" : "text-slate-400"}>
                1. Event & Venue
              </span>
              <span className="text-slate-300">→</span>
              <span className={step === 2 ? "font-bold text-teal-700" : "text-slate-400"}>
                2. Crew, Fleet & Vessels
              </span>
              <span className="text-slate-300">→</span>
              <span className={step === 3 ? "font-bold text-teal-700" : "text-slate-400"}>
                3. Payment & Confirm
              </span>
            </div>
          </div>
          <button
            onClick={handleCloseCheckout}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="space-y-6 p-6">
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Client / Host Name
                </label>
                <input
                  required
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  required
                  value={form.clientPhone}
                  onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Event Type
                </label>
                <select
                  value={form.eventType}
                  onChange={(e) =>
                    setForm({ ...form, eventType: e.target.value as CheckoutInput["eventType"] })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Meal Slot
                  </label>
                  <select
                    value={form.mealSlot}
                    onChange={(e) =>
                      setForm({ ...form, mealSlot: e.target.value as CheckoutInput["mealSlot"] })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                  >
                    <option>Breakfast</option>
                    <option>Lunch</option>
                    <option>High Tea</option>
                    <option>Dinner</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Venue / Function Hall Name
                </label>
                <input
                  required
                  value={form.venueName}
                  onChange={(e) => setForm({ ...form, venueName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dispatching Kitchen Hub
                </label>
                <select
                  value={form.kitchenBranch}
                  onChange={(e) => setForm({ ...form, kitchenBranch: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  {kitchens.map((k) => (
                    <option key={k.id}>{k.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Venue Full Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    required
                    value={form.venueAddress}
                    onChange={(e) => setForm({ ...form, venueAddress: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-4 text-xs sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Users className="h-4 w-4 text-amber-600" />
                    People Involved ({totalPeopleInvolved})
                  </div>
                  <ul className="mt-2 space-y-1 text-slate-600">
                    {logistics.crew.map((c) => (
                      <li key={c.roleId} className="flex justify-between">
                        <span>{c.roleName}</span>
                        <strong className="text-slate-900">×{c.count}</strong>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Truck className="h-4 w-4 text-sky-600" />
                    Transport ({logistics.selectedVehicleIds.length} Vans)
                  </div>
                  <p className="mt-2 text-slate-700">
                    Distance: <strong>{logistics.estimatedDistanceKm} km</strong> round-trip
                  </p>
                  <p className="mt-1 text-slate-500">
                    Insulated hot haul + vessel transport reserved upon confirmation.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Sparkles className="h-4 w-4 text-teal-600" />
                    Vessels & Tableware
                  </div>
                  <ul className="mt-2 space-y-1 text-slate-600">
                    {logistics.selectedVessels
                      .filter((v) => v.quantity > 0)
                      .map((v) => (
                        <li key={v.vesselId} className="flex justify-between gap-2">
                          <span className="truncate">{v.name}</span>
                          <strong className="text-slate-900">{v.quantity}</strong>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <div className="text-xs font-bold text-slate-900">Promo / Corporate Code</div>
                  <div className="text-[11px] text-slate-500">
                    Try <code className="font-bold text-teal-700">GOVIRA10</code> for 10% menu discount
                  </div>
                </div>
                <input
                  value={form.promoCode}
                  onChange={(e) => setForm({ ...form, promoCode: e.target.value })}
                  placeholder="Enter code"
                  className="w-36 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold uppercase text-teal-700"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-900">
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
                              ? "border-teal-600 bg-teal-50 text-teal-800"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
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
                  <label className="mb-2 block text-xs font-bold text-slate-900">Payment Method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["UPI / QR", "Corporate Card", "NetBanking", "Cash"] as const).map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setForm({ ...form, paymentMethod: m })}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                          form.paymentMethod === m
                            ? "border-amber-500 bg-amber-50 text-amber-800"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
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

              <div className="space-y-2 rounded-2xl border border-teal-200 bg-slate-50 p-4 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-teal-600" />
                  Final Payment Summary
                </div>
                {roleConfig.canViewRevenue ? (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>Menu ({totalCartPlates} plates)</span>
                      <span>{formatINR(pricingBreakdown.menuSubtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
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
                      <div className="flex justify-between font-semibold text-emerald-700">
                        <span>Promo (GOVIRA10)</span>
                        <span>-{formatINR(promoSavings)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>GST (5%)</span>
                      <span>{formatINR(finalGst)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                      <span>Grand Total</span>
                      <span>{formatINR(finalGrandTotal)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between rounded-xl bg-teal-600 p-3 text-white">
                      <span className="font-bold">Payable Now</span>
                      <span className="text-lg font-extrabold">{formatINR(payableNow)}</span>
                    </div>
                  </>
                ) : (
                  <p className="text-slate-600">
                    Order will be logged for kitchen prep, crew assignment, and fleet dispatch.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
              >
                Continue →
              </button>
            ) : (
              <button
                type="submit"
                className="rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-500"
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
