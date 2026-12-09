"use client";

import React, { useEffect, useId, useRef, useState } from "react";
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
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { DraftNumberInput } from "@/components/DraftNumberInput";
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
    clearCart,
    totalCartPlates,
    totalPeopleInvolved,
    logistics,
    pricingBreakdown,
  } = useCatering();

  const titleId = useId();
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [confirmState, setConfirmState] = useState<
    | { kind: "clear" }
    | { kind: "item"; id: string; name: string }
    | null
  >(null);

  useEffect(() => {
    if (!isCartOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => {
      drawerRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirmState) {
        setIsCartOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isCartOpen, confirmState, setIsCartOpen]);

  if (!isCartOpen) return null;

  const roleConfig = ROLE_CONFIGS[activeRole];
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm"
      onClick={() => setIsCartOpen(false)}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <ShoppingCart className="h-4 w-4" />
            </div>
            <div>
              <h2 id={titleId} className="text-sm font-bold text-slate-900">
                Govira Catering Cart
              </h2>
              <p className="text-xs text-slate-500">
                {cartPackages.length} package(s) • {totalCartPlates} total plates
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {cartPackages.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmState({ kind: "clear" })}
                className="rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              aria-label="Close catering cart"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Cart Body */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
          {cartPackages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <ShoppingCart className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-3 text-sm font-bold text-slate-900">Your catering cart is empty</p>
              <p className="mt-1 text-xs text-slate-500">
                Add Basic, Starter, Premium, or Custom menu packages to configure plates and proceed to payment.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  setActiveSection("order-builder");
                }}
                className="mt-4 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
              >
                Browse Menu Packages
              </button>
            </div>
          ) : (
            <>
              {cartPackages.map((item) => (
                <div
                  key={item.cartItemId}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                        {item.tier} • {item.dietary}
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900">{item.name}</h3>
                      {canSeeFinancials && (
                        <p className="text-xs text-slate-500">
                          {formatINR(item.pricePerPlate)} / plate
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({ kind: "item", id: item.cartItemId, name: item.name })
                      }
                      aria-label={`Remove ${item.name} from cart`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium text-slate-600">Plates:</span>
                      <button
                        type="button"
                        onClick={() => updateCartItemPlates(item.cartItemId, item.plates - 1)}
                        aria-label={`Decrease plates for ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-200"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <DraftNumberInput
                        value={item.plates}
                        min={1}
                        onCommit={(val) => updateCartItemPlates(item.cartItemId, val)}
                        ariaLabel={`Plates count for ${item.name}`}
                        className="h-7 w-14 rounded-lg border border-slate-300 bg-white text-center text-xs font-bold text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => updateCartItemPlates(item.cartItemId, item.plates + 1)}
                        aria-label={`Increase plates for ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-200"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {canSeeFinancials && (
                      <div className="text-sm font-bold text-teal-700">
                        {formatINR(item.pricePerPlate * item.plates)}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Auto-Synced Logistics Summary */}
              <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Included Logistics & Setup</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      setActiveSection("order-builder");
                    }}
                    className="text-[11px] font-semibold text-teal-700 hover:underline"
                  >
                    Edit in Builder
                  </button>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-amber-600" /> People Involved
                  </span>
                  <span className="font-bold text-slate-900">{totalPeopleInvolved} Staff</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-sky-600" /> Transport Vans
                  </span>
                  <span className="font-bold text-slate-900">
                    {logistics.selectedVehicleIds.length} Vans ({logistics.estimatedDistanceKm} km)
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-emerald-600" /> Vessels & Plates
                  </span>
                  <span className="font-bold text-slate-900">
                    {logistics.selectedVessels
                      .reduce((s, v) => s + v.quantity, 0)
                      .toLocaleString("en-IN")}{" "}
                    units
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {cartPackages.length > 0 && (
          <div className="space-y-3 border-t border-slate-200 bg-white p-5">
            {canSeeFinancials && (
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal (Menu + Crew + Vans + Vessels)</span>
                  <span>{formatINR(pricingBreakdown.grandTotal - pricingBreakdown.gstAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (5%)</span>
                  <span>{formatINR(pricingBreakdown.gstAmount)}</span>
                </div>
                <div className="flex justify-between pt-1 text-base font-extrabold text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-teal-700">{formatINR(pricingBreakdown.grandTotal)}</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                setIsCheckoutOpen(true);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-500"
            >
              Proceed to Checkout & Payment
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.kind === "clear" ? "Clear Catering Cart" : "Remove Package"}
        itemName={
          confirmState?.kind === "clear"
            ? `all ${cartPackages.length} cart package(s)`
            : confirmState?.name || ""
        }
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (confirmState?.kind === "clear") {
            clearCart();
          } else if (confirmState?.kind === "item") {
            removeCartItem(confirmState.id);
          }
          setConfirmState(null);
        }}
      />
    </div>
  );
}
