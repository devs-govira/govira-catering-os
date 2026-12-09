"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Landmark,
  MapPin,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { CheckoutInput, useCatering } from "@/context/CateringContext";
import { getTodayLocalISO, isPastDate, validateIndianPhone } from "@/lib/cateringMath";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";

interface Step1Errors {
  clientName?: string;
  clientPhone?: string;
  eventDate?: string;
  venueName?: string;
  venueAddress?: string;
  kitchenBranch?: string;
}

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
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [errors, setErrors] = useState<Step1Errors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const todayISO = getTodayLocalISO();
  const [form, setForm] = useState<CheckoutInput>({
    clientName: "Kiran Kumar & Family",
    clientPhone: "+91 98481 77550",
    eventDate: todayISO,
    mealSlot: "Dinner",
    eventType: "Wedding & Reception",
    venueName: "Radisson Blu Resort Banquet",
    venueAddress: "Rushikonda Beach Road, Visakhapatnam",
    kitchenBranch: kitchens[0]?.name || "",
    promoCode: "GOVIRA10",
    paymentPlan: "40% Booking Advance",
    paymentMethod: "UPI / QR",
  });

  // Keep selected kitchenBranch synchronized when kitchens change or are deleted
  useEffect(() => {
    if (kitchens.length === 0) {
      if (form.kitchenBranch !== "") {
        setForm((prev) => ({ ...prev, kitchenBranch: "" }));
      }
      return;
    }
    if (!kitchens.some((k) => k.name === form.kitchenBranch)) {
      setForm((prev) => ({ ...prev, kitchenBranch: kitchens[0].name }));
    }
  }, [kitchens, form.kitchenBranch]);

  const isOpen = isCheckoutOpen || Boolean(lastConfirmedOrder);

  const handleCloseCheckout = () => {
    setIsCheckoutOpen(false);
    setStep(1);
    setErrors({});
    setSubmitError("");
    setIsSubmitting(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => {
      dialogRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lastConfirmedOrder) {
          setLastConfirmedOrder(null);
        } else {
          handleCloseCheckout();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, lastConfirmedOrder, setLastConfirmedOrder]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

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

  const validateStep1 = (): boolean => {
    const nextErrors: Step1Errors = {};
    if (!form.clientName.trim()) {
      nextErrors.clientName = "Client / host name is required.";
    }
    if (!validateIndianPhone(form.clientPhone)) {
      nextErrors.clientPhone = "Enter a valid 10-digit Indian mobile number (e.g., +91 98481 77550).";
    }
    if (!form.eventDate || isPastDate(form.eventDate)) {
      nextErrors.eventDate = "Event date cannot be in the past.";
    }
    if (!form.venueName.trim()) {
      nextErrors.venueName = "Venue or function hall name is required.";
    }
    if (!form.venueAddress.trim()) {
      nextErrors.venueAddress = "Full venue address is required.";
    }
    if (!form.kitchenBranch || !kitchens.some((k) => k.name === form.kitchenBranch)) {
      nextErrors.kitchenBranch = "Please select an active dispatching kitchen hub.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAdvanceStep = () => {
    setSubmitError("");
    if (cartPackages.length === 0) {
      setSubmitError("Your catering cart is empty. Add a menu package before continuing.");
      return;
    }
    if (step === 1) {
      if (!validateStep1()) return;
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (cartPackages.length === 0) {
      setSubmitError("Cannot submit an empty catering cart.");
      return;
    }
    if (!validateStep1()) {
      setStep(1);
      return;
    }

    setIsSubmitting(true);
    const created = placeOrder(form);
    setIsSubmitting(false);
    if (!created) {
      setSubmitError("Unable to place order. Please review cart items and try again.");
      return;
    }
    setStep(1);
    setErrors({});
    setSubmitError("");
  };

  // Printable Order Receipt / Event Manifest
  if (lastConfirmedOrder) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm print:static print:block print:bg-white print:p-0">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none print:max-h-none print:w-full print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:p-0 print:shadow-none"
        >
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 print:border print:border-emerald-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h2 id={titleId} className="text-lg font-extrabold text-slate-900">
                  Govira Catering — Event Dispatch Manifest
                </h2>
                <p className="text-xs font-semibold text-teal-700">
                  Order #{lastConfirmedOrder.orderNumber} • Status: {lastConfirmedOrder.status}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLastConfirmedOrder(null)}
              aria-label="Close order confirmation manifest"
              className="no-print rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 text-xs sm:grid-cols-2">
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Event & Venue</div>
              <div className="text-sm font-bold text-slate-900">{lastConfirmedOrder.clientName}</div>
              <div className="text-slate-600">{lastConfirmedOrder.clientPhone}</div>
              <div className="text-slate-700">
                {lastConfirmedOrder.eventType} • {lastConfirmedOrder.mealSlot}
              </div>
              <div className="text-slate-500">{lastConfirmedOrder.eventDate}</div>
              <div className="text-slate-500">
                {lastConfirmedOrder.venueName} — {lastConfirmedOrder.venueAddress}
              </div>
              <div className="font-semibold text-teal-700">
                Hub: {lastConfirmedOrder.kitchenBranch}
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">
                Operations Allocated
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Plates:</span>
                <strong className="text-slate-900">{lastConfirmedOrder.totalPlates}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>People Involved:</span>
                <strong className="text-slate-900">
                  {lastConfirmedOrder.totalPeopleInvolved} Staff
                </strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Transport Vehicles:</span>
                <strong className="text-slate-900">
                  {lastConfirmedOrder.vehicleIds.length} Vans ({lastConfirmedOrder.distanceKm} km)
                </strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Vessels Booked:</span>
                <strong className="text-slate-900">
                  {lastConfirmedOrder.vessels.reduce((s, v) => s + v.quantity, 0)} Units
                </strong>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-xs">
            <div className="mb-2 text-[11px] font-bold uppercase text-slate-500">
              Menu Packages
            </div>
            <ul className="space-y-1.5">
              {lastConfirmedOrder.packages.map((pkg) => (
                <li key={pkg.cartItemId} className="flex justify-between text-slate-700">
                  <span>
                    <strong>{pkg.name}</strong> ({pkg.tier} • {pkg.plates} plates)
                  </span>
                  {canSeeFinancials && (
                    <span className="font-semibold text-slate-900">
                      {formatINR(pkg.pricePerPlate * pkg.plates)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {canSeeFinancials && (
            <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4 text-xs">
              <div className="flex justify-between text-slate-700">
                <span>Grand Total (incl. 5% GST)</span>
                <strong className="text-slate-900">
                  {formatINR(lastConfirmedOrder.grandTotal)}
                </strong>
              </div>
              <div className="mt-1 flex justify-between text-slate-700">
                <span>Demo Payment Recorded ({lastConfirmedOrder.paymentMethod})</span>
                <strong className="text-emerald-700">
                  {formatINR(lastConfirmedOrder.amountPaid)}
                </strong>
              </div>
              <div className="mt-1 flex justify-between text-slate-500">
                <span>Balance Due</span>
                <span>
                  {formatINR(
                    Math.max(0, lastConfirmedOrder.grandTotal - lastConfirmedOrder.amountPaid)
                  )}
                </span>
              </div>
            </div>
          )}

          <div className="no-print mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              Print Event Manifest
            </button>
            <button
              type="button"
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
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={handleCloseCheckout}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none"
      >
        {/* Top Checkout Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id={titleId} className="text-base font-bold text-slate-900">
              Govira Catering Checkout ({cartPackages.length} Packages • {totalCartPlates} Plates)
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:gap-3">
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
            type="button"
            onClick={handleCloseCheckout}
            aria-label="Close checkout modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} noValidate className="space-y-6 p-6">
          {submitError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Client / Host Name <span className="text-rose-600">*</span>
                </label>
                <input
                  value={form.clientName}
                  onChange={(e) => {
                    setForm({ ...form, clientName: e.target.value });
                    if (errors.clientName) setErrors({ ...errors, clientName: undefined });
                  }}
                  aria-invalid={Boolean(errors.clientName)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                {errors.clientName && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">
                    {errors.clientName}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phone Number <span className="text-rose-600">*</span>
                </label>
                <input
                  type="tel"
                  value={form.clientPhone}
                  onChange={(e) => {
                    setForm({ ...form, clientPhone: e.target.value });
                    if (errors.clientPhone) setErrors({ ...errors, clientPhone: undefined });
                  }}
                  aria-invalid={Boolean(errors.clientPhone)}
                  placeholder="+91 98481 77550"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                {errors.clientPhone && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">
                    {errors.clientPhone}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Event Type
                </label>
                <select
                  aria-label="Event Type"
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
                    Event Date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    min={todayISO}
                    value={form.eventDate}
                    onChange={(e) => {
                      setForm({ ...form, eventDate: e.target.value });
                      if (errors.eventDate) setErrors({ ...errors, eventDate: undefined });
                    }}
                    aria-invalid={Boolean(errors.eventDate)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                  />
                  {errors.eventDate && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      {errors.eventDate}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Meal Slot
                  </label>
                  <select
                    aria-label="Meal Slot"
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
                  Venue / Function Hall Name <span className="text-rose-600">*</span>
                </label>
                <input
                  value={form.venueName}
                  onChange={(e) => {
                    setForm({ ...form, venueName: e.target.value });
                    if (errors.venueName) setErrors({ ...errors, venueName: undefined });
                  }}
                  aria-invalid={Boolean(errors.venueName)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                {errors.venueName && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">
                    {errors.venueName}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dispatching Kitchen Hub <span className="text-rose-600">*</span>
                </label>
                <select
                  aria-label="Dispatching Kitchen Hub"
                  value={form.kitchenBranch}
                  onChange={(e) => {
                    setForm({ ...form, kitchenBranch: e.target.value });
                    if (errors.kitchenBranch) setErrors({ ...errors, kitchenBranch: undefined });
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  {kitchens.length === 0 ? (
                    <option value="">No kitchen hubs available</option>
                  ) : (
                    kitchens.map((k) => <option key={k.id}>{k.name}</option>)
                  )}
                </select>
                {errors.kitchenBranch && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">
                    {errors.kitchenBranch}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Venue Full Address <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <input
                    value={form.venueAddress}
                    onChange={(e) => {
                      setForm({ ...form, venueAddress: e.target.value });
                      if (errors.venueAddress) setErrors({ ...errors, venueAddress: undefined });
                    }}
                    aria-invalid={Boolean(errors.venueAddress)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900"
                  />
                </div>
                {errors.venueAddress && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">
                    {errors.venueAddress}
                  </p>
                )}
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
                  aria-label="Promo code"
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
                          aria-pressed={form.paymentPlan === plan}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                            form.paymentPlan === plan
                              ? "border-teal-600 bg-teal-50 text-teal-800"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span>{plan}</span>
                          {canSeeFinancials && (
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
                  <label className="mb-2 block text-xs font-bold text-slate-900">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["UPI / QR", "Corporate Card", "NetBanking", "Cash"] as const).map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setForm({ ...form, paymentMethod: m })}
                        aria-pressed={form.paymentMethod === m}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                          form.paymentMethod === m
                            ? "border-amber-500 bg-amber-50 text-amber-800"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {m === "UPI / QR" ? (
                          <QrCode className="h-3.5 w-3.5" />
                        ) : m === "NetBanking" ? (
                          <Landmark className="h-3.5 w-3.5" />
                        ) : m === "Cash" ? (
                          <Wallet className="h-3.5 w-3.5" />
                        ) : (
                          <CreditCard className="h-3.5 w-3.5" />
                        )}
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clear Demo Payment Preview Panel */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-slate-700">
                  <div className="flex items-center justify-between font-bold text-amber-900">
                    <span>Selected: {form.paymentMethod}</span>
                    <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px]">
                      DEMO PREVIEW
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">
                    {form.paymentMethod === "UPI / QR" &&
                      "Demo UPI VPA: goviracatering@upi — simulates recording a local UPI settlement (no live charge processed)."}
                    {form.paymentMethod === "Corporate Card" &&
                      "Simulates corporate card authorization on local demo ledger (no card details collected or charged)."}
                    {form.paymentMethod === "NetBanking" &&
                      "Simulates NEFT/RTGS corporate transfer entry (no external bank transfer triggered)."}
                    {form.paymentMethod === "Cash" &&
                      "Logs event-day cash collection receipt in the local demo Cash Management ledger."}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-teal-200 bg-slate-50 p-4 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-teal-600" />
                  Final Payment Summary
                </div>
                {canSeeFinancials ? (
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
                      <span className="font-bold">Demo Amount Recorded</span>
                      <span className="text-lg font-extrabold">{formatINR(payableNow)}</span>
                    </div>
                  </>
                ) : (
                  <p className="text-slate-600">
                    Order will be logged for kitchen prep, crew assignment, and fleet dispatch. Financial totals remain hidden under your role permissions.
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
                onClick={handleAdvanceStep}
                disabled={cartPackages.length === 0}
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-40"
              >
                Continue →
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting || cartPackages.length === 0}
                className="rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-500 disabled:opacity-40"
              >
                {isSubmitting ? "Confirming..." : "Confirm Demo Catering Order"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
