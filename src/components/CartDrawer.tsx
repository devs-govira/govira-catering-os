"use client";

import React from "react";
import {
  ArrowRight,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";

export function CartDrawer() {
  const {
    activeRole,
    isCartOpen,
    setIsCartOpen,
    setIsCheckoutOpen,
    setActiveSection,
    cartPackages,
    updateCartItemPlates,
    removeCartItem,
    totalCartPlates,
    totalPeopleInvolved,
    logistics,
    pricingBreakdown,
  } = useCatering();

  if (!isCartOpen) return null;

  const roleConfig = ROLE_CONFIGS[activeRole];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#0B1120] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
              <ShoppingCart className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Govira Catering Cart</h2>
              <p className="text-xs text-slate-400">
                {cartPackages.length} package(s) • {totalCartPlates} total plates
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {cartPackages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center">
              <ShoppingCart className="mx-auto h-8 w-8 text-slate-500" />
              <p className="mt-3 text-sm font-semibold text-white">Your catering cart is empty</p>
              <p className="mt-1 text-xs text-slate-400">
                Add Basic, Starter, Premium, or Custom menu packages to configure plates and proceed to payment.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setActiveSection("order-builder");
                }}
                className="mt-4 rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950"
              >
                Browse Menu Packages
              </button>
            </div>
          ) : (
            <>
              {cartPackages.map((item) => (
                <div
                  key={item.cartItemId}
                  className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-300">
                        {item.tier} • {item.dietary}
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold text-white">{item.name}</h3>
                      {roleConfig.canViewRevenue && (
                        <p className="text-xs text-slate-400">
                          {formatINR(item.pricePerPlate)} / plate
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => removeCartItem(item.cartItemId)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">Plates:</span>
                      <button
                        onClick={() => updateCartItemPlates(item.cartItemId, item.plates - 25)}
                        className="rounded-lg bg-slate-800 p-1 text-slate-300 hover:bg-slate-700"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-12 text-center text-xs font-bold text-white">
                        {item.plates}
                      </span>
                      <button
                        onClick={() => updateCartItemPlates(item.cartItemId, item.plates + 25)}
                        className="rounded-lg bg-slate-800 p-1 text-slate-300 hover:bg-slate-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {roleConfig.canViewRevenue && (
                      <div className="text-sm font-bold text-teal-300">
                        {formatINR(item.pricePerPlate * item.plates)}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Auto-Synced Logistics Summary */}
              <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Included Logistics & Setup</span>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setActiveSection("order-builder");
                    }}
                    className="text-[11px] font-semibold text-teal-400 hover:underline"
                  >
                    Edit in Builder
                  </button>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-amber-400" /> People Involved
                  </span>
                  <span className="font-semibold">{totalPeopleInvolved} Staff</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-sky-400" /> Transport Vans
                  </span>
                  <span className="font-semibold">
                    {logistics.selectedVehicleIds.length} Vans ({logistics.estimatedDistanceKm} km)
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-emerald-400" /> Vessels & Plates
                  </span>
                  <span className="font-semibold">
                    {logistics.selectedVessels.reduce((s, v) => s + v.quantity, 0).toLocaleString("en-IN")} units
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {cartPackages.length > 0 && (
          <div className="border-t border-slate-800 bg-[#080D18] p-5 space-y-3">
            {roleConfig.canViewRevenue && (
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal (Menu + Crew + Vans + Vessels)</span>
                  <span>
                    {formatINR(pricingBreakdown.grandTotal - pricingBreakdown.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>GST (5%)</span>
                  <span>{formatINR(pricingBreakdown.gstAmount)}</span>
                </div>
                <div className="flex justify-between pt-1 text-base font-extrabold text-white">
                  <span>Grand Total</span>
                  <span className="text-teal-300">{formatINR(pricingBreakdown.grandTotal)}</span>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                setIsCartOpen(false);
                setIsCheckoutOpen(true);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg hover:brightness-110"
            >
              Proceed to Checkout & Payment
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
