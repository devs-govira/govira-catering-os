"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ChefHat,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  Truck,
  Users,
  UtensilsCrossed,
  Wand2,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { DraftNumberInput } from "@/components/DraftNumberInput";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";
import { DietaryType, DishItem, MenuPackage, MenuTier } from "@/types/catering";

export function OrderBuilderView() {
  const {
    activeRole,
    menus,
    addCustomMenuPackage,
    customDishes,
    addCustomDish,
    deleteCustomDish,
    vessels,
    vehicles,
    cartPackages,
    logistics,
    totalCartPlates,
    totalPeopleInvolved,
    pricingBreakdown,
    addPackageToCart,
    updateCartItemPlates,
    removeCartItem,
    autoScaleLogistics,
    updateCrewCount,
    addCustomCrewRole,
    removeCrewRole,
    toggleVehicle,
    setDistanceKm,
    updateVesselQty,
    setIsCartOpen,
    setIsCheckoutOpen,
  } = useCatering();

  const roleConfig = ROLE_CONFIGS[activeRole];
  const canSeeFinancials = roleConfig.canViewRevenue && roleConfig.canViewFinancialTotals;

  const [selectedTier, setSelectedTier] = useState<"All" | MenuTier>("All");
  const [selectedDietary, setSelectedDietary] = useState<"All" | DietaryType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [quickPlatesMap, setQuickPlatesMap] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<"menus" | "custom" | "logistics">("menus");

  // Custom Menu Studio state
  const [customName, setCustomName] = useState("Govira Signature Custom Feast");
  const [selectedDishIds, setSelectedDishIds] = useState<string[]>([
    "d-st-2",
    "d-mc-1",
    "d-br-2",
    "d-rd-1",
    "d-ds-2",
    "d-bv-1",
  ]);
  const [customPlates, setCustomPlates] = useState(100);

  // Add new custom dish on-the-fly
  const [newDishName, setNewDishName] = useState("");
  const [newDishCategory, setNewDishCategory] = useState<DishItem["category"]>("Starter");
  const [newDishPrice, setNewDishPrice] = useState(90);
  const [newDishVeg, setNewDishVeg] = useState(true);
  const [dishError, setDishError] = useState("");

  // Add custom crew role on-the-fly
  const [newCrewName, setNewCrewName] = useState("");
  const [newCrewCount, setNewCrewCount] = useState(1);
  const [newCrewRate, setNewCrewRate] = useState(1200);

  // Confirmation dialog state
  const [pendingDelete, setPendingDelete] = useState<
    | { kind: "cart-item"; id: string; label: string }
    | { kind: "dish"; id: string; label: string }
    | { kind: "crew-role"; id: string; label: string }
    | null
  >(null);

  const filteredMenus = useMemo(() => {
    return menus.filter((m) => {
      if (selectedTier !== "All" && m.tier !== selectedTier) return false;
      if (selectedDietary !== "All" && m.dietary !== selectedDietary) return false;
      if (
        searchQuery.trim() &&
        !m.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !m.items.some((i) => i.toLowerCase().includes(searchQuery.toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [menus, selectedTier, selectedDietary, searchQuery]);

  const selectedDishes = useMemo(
    () => customDishes.filter((d) => selectedDishIds.includes(d.id)),
    [customDishes, selectedDishIds]
  );

  const customPerPlatePrice = useMemo(
    () => Math.max(99, selectedDishes.reduce((s, d) => s + d.pricePerPlate, 0)),
    [selectedDishes]
  );

  const customDietary: DietaryType = useMemo(() => {
    const hasNonVeg = selectedDishes.some((d) => !d.isVeg);
    return hasNonVeg ? "Veg & Non-Veg" : "Veg";
  }, [selectedDishes]);

  const toggleDish = (id: string) => {
    setSelectedDishIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateCustomDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName.trim()) {
      setDishError("Please enter a dish name.");
      return;
    }
    setDishError("");
    const dish: DishItem = {
      id: `d-custom-${Date.now()}`,
      name: newDishName.trim(),
      category: newDishCategory,
      pricePerPlate: Math.max(10, newDishPrice),
      isVeg: newDishVeg,
      prepMinutes: 30,
    };
    addCustomDish(dish);
    setSelectedDishIds((prev) => [...prev, dish.id]);
    setNewDishName("");
  };

  const handleAddCustomToCart = () => {
    if (selectedDishes.length === 0) return;
    const customPkg: MenuPackage = {
      id: `pkg-custom-${Date.now()}`,
      name: customName.trim() || "Govira Custom Catering Menu",
      tier: "Custom",
      tagline: `Bespoke ${selectedDishes.length}-dish custom spread built in Order Studio`,
      dietary: customDietary,
      pricePerPlate: customPerPlatePrice,
      minPlates: 1,
      rating: 5.0,
      ordersCount: 1,
      items: selectedDishes.map((d) => d.name),
      prepLeadHours: 8,
      marginPercent: 42,
    };
    addCustomMenuPackage(customPkg);
    addPackageToCart(customPkg, Math.max(1, customPlates), "Built via Custom Menu Studio");
  };

  const dishCategories = [
    "Starter",
    "Main Course",
    "Biryani & Rice",
    "Breads",
    "Dessert",
    "Live Counter",
    "Beverage",
  ] as const;

  const setPkgPlates = (pkgId: string, val: number) => {
    setQuickPlatesMap((prev) => ({ ...prev, [pkgId]: Math.max(1, Math.round(val)) }));
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === "cart-item") {
      removeCartItem(pendingDelete.id);
    } else if (pendingDelete.kind === "dish") {
      deleteCustomDish(pendingDelete.id);
      setSelectedDishIds((prev) => prev.filter((id) => id !== pendingDelete.id));
    } else if (pendingDelete.kind === "crew-role") {
      removeCrewRole(pendingDelete.id);
    }
    setPendingDelete(null);
  };

  return (
    <div className="space-y-5 pb-20 xl:pb-0">
      {/* Top Step Navigation Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              LIVE ORDERING
            </span>
            <span className="text-xs font-semibold text-teal-700">
              Amazon-Style Catering Configurator & Checkout
            </span>
          </div>
          <h2 className="mt-1.5 text-sm font-bold text-slate-900 sm:text-lg">
            Configure Menu (Basic / Starter / Premium / Custom) • Exact Plates • People • Transport • Vessels
          </h2>
        </div>

        {/* Mode Tabs */}
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("menus")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "menus"
                ? "bg-teal-600 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <UtensilsCrossed className="h-3.5 w-3.5" />
            1. Menu Packages
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("custom")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "custom"
                ? "bg-amber-500 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            2. Custom Menu Studio
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("logistics")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "logistics"
                ? "bg-sky-600 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            3. Plates, Crew, Transport & Vessels
          </button>
        </div>
      </div>

      {/* Tablet/Laptop Quick Summary Strip (< xl) so users never scroll far for totals/checkout */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-3 shadow-sm xl:hidden">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-bold text-slate-900">
            Cart: {cartPackages.length} pkg • {totalCartPlates} plates
          </span>
          <span className="text-slate-600">
            {totalPeopleInvolved} crew • {logistics.selectedVehicleIds.length} vans
          </span>
          {canSeeFinancials && (
            <span className="font-extrabold text-teal-800">
              Total: {formatINR(pricingBreakdown.grandTotal)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Open Cart
          </button>
          <button
            type="button"
            disabled={cartPackages.length === 0}
            onClick={() => setIsCheckoutOpen(true)}
            className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-500 disabled:opacity-40"
          >
            Checkout →
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Main Workspace (8 cols) */}
        <div className="space-y-6 xl:col-span-8">
          {activeTab === "menus" && (
            <>
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["All", "Basic", "Starter", "Premium", "Custom"] as const).map((tier) => (
                    <button
                      type="button"
                      key={tier}
                      onClick={() => setSelectedTier(tier)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        selectedTier === tier
                          ? "bg-teal-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setActiveTab("custom")}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                  >
                    + Build Custom Menu
                  </button>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                  <select
                    aria-label="Filter menus by dietary preference"
                    value={selectedDietary}
                    onChange={(e) => setSelectedDietary(e.target.value as "All" | DietaryType)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
                  >
                    <option value="All">All Dietary</option>
                    <option value="Veg">Pure Veg</option>
                    <option value="Veg & Non-Veg">Veg & Non-Veg</option>
                    <option value="Jain Friendly">Jain Friendly</option>
                  </select>

                  <div className="relative flex-1 sm:flex-initial">
                    <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Search menu packages or dishes"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search biryani, chaat..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none sm:w-44"
                    />
                  </div>
                </div>
              </div>

              {/* Product Grid */}
              {filteredMenus.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                  No menu packages match your current filters. Try resetting your search or building a custom menu.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredMenus.map((pkg) => {
                    const chosenPlates = quickPlatesMap[pkg.id] ?? pkg.minPlates;
                    const inCart = cartPackages.some((c) => c.packageId === pkg.id);
                    const isPureVeg = pkg.dietary === "Veg" || pkg.dietary === "Jain Friendly";
                    return (
                      <div
                        key={pkg.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-400 hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  pkg.tier === "Premium"
                                    ? "border-teal-200 bg-teal-50 text-teal-700"
                                    : pkg.tier === "Starter"
                                      ? "border-sky-200 bg-sky-50 text-sky-700"
                                      : pkg.tier === "Custom"
                                        ? "border-amber-200 bg-amber-50 text-amber-800"
                                        : "border-slate-200 bg-slate-100 text-slate-700"
                                }`}
                              >
                                {pkg.tier}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                                  isPureVeg
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : "border-rose-200 bg-rose-50 text-rose-700"
                                }`}
                              >
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    isPureVeg ? "bg-emerald-600" : "bg-rose-600"
                                  }`}
                                />
                                {pkg.dietary}
                              </span>
                              {pkg.popular && (
                                <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                                  Bestseller
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {pkg.rating}
                            </div>
                          </div>

                          <h3 className="mt-3 text-base font-bold text-slate-900">{pkg.name}</h3>
                          <p className="mt-1 text-xs text-slate-500">{pkg.tagline}</p>

                          <div className="mt-3 flex items-baseline gap-2">
                            {canSeeFinancials ? (
                              <>
                                <span className="text-2xl font-extrabold text-teal-700">
                                  {formatINR(pkg.pricePerPlate)}
                                </span>
                                <span className="text-xs text-slate-500">/ plate</span>
                              </>
                            ) : (
                              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-500">
                                Rate hidden (Super Admin)
                              </span>
                            )}
                            <span className="ml-auto text-[11px] font-medium text-slate-500">
                              Suggested min: {pkg.minPlates}
                            </span>
                          </div>

                          <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                            {pkg.items.slice(0, 5).map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                                <span>{item}</span>
                              </li>
                            ))}
                            {pkg.items.length > 5 && (
                              <li className="pl-5 text-[11px] font-semibold text-teal-700">
                                + {pkg.items.length - 5} more signature items included
                              </li>
                            )}
                          </ul>
                        </div>

                        {/* Exact +1 / -1 / Draft Input Plate Selector + Add to Cart */}
                        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-700">No. of Plates:</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPkgPlates(pkg.id, chosenPlates - 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200"
                                aria-label={`Decrease plates for ${pkg.name} by 1`}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <DraftNumberInput
                                value={chosenPlates}
                                min={1}
                                onCommit={(val) => setPkgPlates(pkg.id, val)}
                                ariaLabel={`Number of plates for ${pkg.name}`}
                                className="h-8 w-16 rounded-lg border border-slate-300 bg-white px-2 text-center text-xs font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setPkgPlates(pkg.id, chosenPlates + 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200"
                                aria-label={`Increase plates for ${pkg.name} by 1`}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-400">Quick add:</span>
                            <div className="flex items-center gap-1">
                              {[10, 50, 100].map((jump) => (
                                <button
                                  type="button"
                                  key={jump}
                                  onClick={() => setPkgPlates(pkg.id, chosenPlates + jump)}
                                  className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-semibold text-slate-600 hover:bg-teal-50 hover:text-teal-700"
                                >
                                  +{jump}
                                </button>
                              ))}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => addPackageToCart(pkg, chosenPlates)}
                            className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                              inCart
                                ? "border border-teal-600 bg-teal-50 text-teal-800 hover:bg-teal-100"
                                : "bg-amber-400 text-slate-950 shadow-sm hover:bg-amber-500"
                            }`}
                          >
                            <ShoppingCart className="h-4 w-4" />
                            {inCart
                              ? `Add +${chosenPlates} More Plates to Cart`
                              : `Add to Catering Cart (${chosenPlates} Plates)`}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {activeTab === "custom" && (
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <h3 className="text-base font-bold text-slate-900">
                      Govira Custom Menu Studio
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Pick dishes from the catalog or add/remove dishes below
                  </p>
                </div>
                {canSeeFinancials && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-right">
                    <div className="text-[11px] font-semibold text-amber-800">
                      Custom Per-Plate Rate
                    </div>
                    <div className="text-xl font-extrabold text-amber-700">
                      {formatINR(customPerPlatePrice)}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Custom Package Name
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    No. of Plates ({customDietary}) — Exact Count
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomPlates((p) => Math.max(1, p - 1))}
                      aria-label="Decrease custom plates by 1"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-200"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <DraftNumberInput
                      value={customPlates}
                      min={1}
                      onCommit={setCustomPlates}
                      ariaLabel="Number of custom menu plates"
                      className="h-9 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-center text-xs font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setCustomPlates((p) => p + 1)}
                      aria-label="Increase custom plates by 1"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-200"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Add Your Own Dish Form */}
              <form
                onSubmit={handleCreateCustomDish}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-[160px] flex-1">
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Add New Dish to Studio
                    </label>
                    <input
                      value={newDishName}
                      onChange={(e) => {
                        setNewDishName(e.target.value);
                        if (dishError) setDishError("");
                      }}
                      placeholder="e.g., Bamboo Chicken / Live Jalebi"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Category
                    </label>
                    <select
                      aria-label="New dish category"
                      value={newDishCategory}
                      onChange={(e) => setNewDishCategory(e.target.value as DishItem["category"])}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      {dishCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  {roleConfig.canEditPricing && (
                    <div className="w-24">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        ₹ / Plate
                      </label>
                      <DraftNumberInput
                        value={newDishPrice}
                        min={10}
                        onCommit={setNewDishPrice}
                        ariaLabel="New dish price per plate"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                  )}
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Type
                    </label>
                    <select
                      aria-label="New dish dietary type"
                      value={newDishVeg ? "veg" : "nonveg"}
                      onChange={(e) => setNewDishVeg(e.target.value === "veg")}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      <option value="veg">Veg</option>
                      <option value="nonveg">Non-Veg</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
                  >
                    + Add Dish
                  </button>
                </div>
                {dishError && <p className="text-[11px] font-semibold text-rose-600">{dishError}</p>}
              </form>

              <div className="space-y-4">
                {dishCategories.map((cat) => {
                  const items = customDishes.filter((d) => d.category === cat);
                  if (items.length === 0) return null;
                  return (
                    <div key={cat}>
                      <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        {cat}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {items.map((dish) => {
                          const checked = selectedDishIds.includes(dish.id);
                          return (
                            <div
                              key={dish.id}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                                checked
                                  ? "border-teal-500 bg-teal-50 text-slate-900 ring-1 ring-teal-500/30"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => toggleDish(dish.id)}
                                aria-pressed={checked}
                                className="flex flex-1 items-center justify-between gap-2 text-left"
                              >
                                <span className="flex items-center gap-2">
                                  <span
                                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                      dish.isVeg ? "bg-emerald-600" : "bg-rose-600"
                                    }`}
                                  />
                                  <span className="font-semibold">{dish.name}</span>
                                </span>
                                {canSeeFinancials && (
                                  <span className="font-bold text-teal-700">
                                    +{formatINR(dish.pricePerPlate)}
                                  </span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({ kind: "dish", id: dish.id, label: dish.name })
                                }
                                aria-label={`Delete dish ${dish.name}`}
                                className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAddCustomToCart}
                disabled={selectedDishes.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-500 disabled:opacity-40"
              >
                <ShoppingCart className="h-4 w-4" />
                Add Custom Menu ({selectedDishes.length} Dishes × {customPlates} Plates) to Cart
              </button>
            </div>
          )}

          {activeTab === "logistics" && (
            <div className="space-y-6">
              {/* No. of Plates */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      No. of Plates (Exact +1 / -1 or Direct Edit)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Current Cart Total:{" "}
                      <strong className="text-teal-700">{totalCartPlates} Plates</strong>. Adjust
                      individual packages below or sync recommended logistics.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => autoScaleLogistics(totalCartPlates || 150)}
                    className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-700 hover:bg-teal-100"
                  >
                    Auto-Sync Crew, Vans & Vessels
                  </button>
                </div>

                {cartPackages.length > 0 && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {cartPackages.map((cp) => (
                      <div
                        key={cp.cartItemId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-slate-900">{cp.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {cp.tier}
                            {canSeeFinancials ? ` • ${formatINR(cp.pricePerPlate)}/plate` : ""}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateCartItemPlates(cp.cartItemId, cp.plates - 1)}
                            aria-label={`Decrease plates for ${cp.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <DraftNumberInput
                            value={cp.plates}
                            min={1}
                            onCommit={(val) => updateCartItemPlates(cp.cartItemId, val)}
                            ariaLabel={`Plates for ${cp.name}`}
                            className="h-7 w-14 rounded-lg border border-slate-300 bg-white text-center text-xs font-bold text-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => updateCartItemPlates(cp.cartItemId, cp.plates + 1)}
                            aria-label={`Increase plates for ${cp.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({
                                kind: "cart-item",
                                id: cp.cartItemId,
                                label: cp.name,
                              })
                            }
                            aria-label={`Remove ${cp.name} from cart`}
                            className="ml-1 rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* People Involved */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-teal-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      People Involved ({totalPeopleInvolved} Staff Assigned)
                    </h3>
                  </div>
                  {canSeeFinancials && (
                    <span className="text-xs font-bold text-teal-700">
                      Crew Cost: {formatINR(pricingBreakdown.crewCost)}
                    </span>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {logistics.crew.map((member) => (
                    <div
                      key={member.roleId}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">{member.roleName}</div>
                        <div className="text-[11px] text-slate-500">
                          {canSeeFinancials
                            ? `${formatINR(member.ratePerEvent)} / person`
                            : "Standard event shift"}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCrewCount(member.roleId, member.count - 1)}
                          aria-label={`Decrease ${member.roleName} count`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <DraftNumberInput
                          value={member.count}
                          min={0}
                          onCommit={(val) => updateCrewCount(member.roleId, val)}
                          ariaLabel={`Count for ${member.roleName}`}
                          className="h-7 w-11 rounded-lg border border-slate-300 bg-white text-center text-xs font-bold text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => updateCrewCount(member.roleId, member.count + 1)}
                          aria-label={`Increase ${member.roleName} count`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              kind: "crew-role",
                              id: member.roleId,
                              label: member.roleName,
                            })
                          }
                          aria-label={`Remove ${member.roleName} role`}
                          className="ml-1 rounded p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add custom crew role */}
                <div className="mt-3 flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-3">
                  <div className="min-w-[140px] flex-1">
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Add Crew Role (e.g., Event Security / Valet)
                    </label>
                    <input
                      value={newCrewName}
                      onChange={(e) => setNewCrewName(e.target.value)}
                      placeholder="Role title"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="w-16">
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Count
                    </label>
                    <DraftNumberInput
                      value={newCrewCount}
                      min={1}
                      onCommit={setNewCrewCount}
                      ariaLabel="Custom crew role count"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  {roleConfig.canEditPricing && (
                    <div className="w-24">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        ₹ / Head
                      </label>
                      <DraftNumberInput
                        value={newCrewRate}
                        min={0}
                        onCommit={setNewCrewRate}
                        ariaLabel="Custom crew role rate per head"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      addCustomCrewRole(
                        newCrewName,
                        newCrewCount,
                        roleConfig.canEditPricing ? newCrewRate : 1200
                      );
                      setNewCrewName("");
                    }}
                    className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
                  >
                    + Add Role
                  </button>
                </div>
              </div>

              {/* Transport */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-sky-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Transport Fleet ({logistics.selectedVehicleIds.length} Vehicles Selected)
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-medium text-slate-600">Round-Trip Distance (km):</span>
                    <DraftNumberInput
                      value={logistics.estimatedDistanceKm}
                      min={1}
                      onCommit={setDistanceKm}
                      ariaLabel="Estimated round-trip distance in kilometers"
                      className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {vehicles.map((v) => {
                    const selected = logistics.selectedVehicleIds.includes(v.id);
                    const tripCost = v.baseFee + v.perKmRate * logistics.estimatedDistanceKm;
                    return (
                      <button
                        type="button"
                        key={v.id}
                        onClick={() => toggleVehicle(v.id)}
                        aria-pressed={selected}
                        className={`flex items-start justify-between rounded-xl border p-3.5 text-left transition ${
                          selected
                            ? "border-sky-500 bg-sky-50 ring-1 ring-sky-500/30"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold text-slate-900">{v.name}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {v.vehicleNumber} • Up to {v.plateCapacity} plates • {v.driverName}
                          </div>
                          {canSeeFinancials && (
                            <div className="mt-1.5 text-xs font-bold text-sky-700">
                              Est. {formatINR(tripCost)}
                            </div>
                          )}
                        </div>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            selected
                              ? "bg-sky-600 text-white"
                              : "border border-slate-200 bg-white text-slate-600"
                          }`}
                        >
                          {selected ? "Selected" : "Select"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Vessels */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-amber-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Vessels, Chafing Dishes & Tableware Kit (+1 / -1 or Direct Qty)
                    </h3>
                  </div>
                  {canSeeFinancials && (
                    <span className="text-xs font-bold text-amber-700">
                      Vessel Rental: {formatINR(pricingBreakdown.vesselRentalCost)}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  {vessels
                    .filter((v) => v.category !== "Raw Ingredient")
                    .map((inv) => {
                      const avail = Math.max(
                        0,
                        inv.totalStock - inv.inUseAtEvents - inv.damagedOrRepair
                      );
                      const currentQty =
                        logistics.selectedVessels.find((sv) => sv.vesselId === inv.id)?.quantity ??
                        0;
                      return (
                        <div
                          key={inv.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                        >
                          <div>
                            <div className="text-xs font-bold text-slate-900">{inv.name}</div>
                            <div className="text-[11px] text-slate-500">
                              Available: <strong className="text-emerald-700">{avail}</strong> /{" "}
                              {inv.totalStock} {inv.unit}
                              {canSeeFinancials && ` • ${formatINR(inv.rentalRatePerEvent)}/unit`}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateVesselQty(inv.id, currentQty - 1)}
                              aria-label={`Decrease quantity for ${inv.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <DraftNumberInput
                              value={currentQty}
                              min={0}
                              max={avail}
                              onCommit={(val) => updateVesselQty(inv.id, val)}
                              ariaLabel={`Quantity for ${inv.name}`}
                              className="h-7 w-16 rounded-lg border border-slate-300 bg-white text-center text-xs font-bold text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => updateVesselQty(inv.id, currentQty + 1)}
                              aria-label={`Increase quantity for ${inv.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            {(inv.unit === "Plates" || inv.unit === "Sets") && (
                              <button
                                type="button"
                                onClick={() => updateVesselQty(inv.id, currentQty + 50)}
                                aria-label={`Add 50 ${inv.unit} of ${inv.name}`}
                                className="rounded border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-teal-50 hover:text-teal-700"
                              >
                                +50
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Amazon-Style Order Summary Buy Box (4 cols on xl) */}
        <div className="xl:col-span-4">
          <div className="sticky top-24 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-teal-600" />
                <h3 className="text-sm font-bold text-slate-900">Catering Order Summary</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Open Full Cart
              </button>
            </div>

            {cartPackages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
                Your catering cart is empty. Pick a Basic, Starter, Premium, or Custom menu package to begin.
              </div>
            ) : (
              <div className="space-y-2.5">
                {cartPackages.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold text-slate-900">{item.name}</div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartItemPlates(item.cartItemId, item.plates - 1)}
                          aria-label={`Decrease plates for ${item.name}`}
                          className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="font-semibold text-slate-700">{item.plates} plates</span>
                        <button
                          type="button"
                          onClick={() => updateCartItemPlates(item.cartItemId, item.plates + 1)}
                          aria-label={`Increase plates for ${item.name}`}
                          className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    {canSeeFinancials && (
                      <div className="shrink-0 font-bold text-teal-700">
                        {formatINR(item.pricePerPlate * item.plates)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 6-Point Catering Logistics Checklist */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <UtensilsCrossed className="h-3.5 w-3.5 text-teal-600" /> Total Plates
                </span>
                <span className="font-bold text-slate-900">{totalCartPlates} Plates</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <ChefHat className="h-3.5 w-3.5 text-amber-600" /> People Involved
                </span>
                <span className="font-bold text-slate-900">{totalPeopleInvolved} Crew</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Truck className="h-3.5 w-3.5 text-sky-600" /> Transport Fleet
                </span>
                <span className="font-bold text-slate-900">
                  {logistics.selectedVehicleIds.length} Vans ({logistics.estimatedDistanceKm} km)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Package className="h-3.5 w-3.5 text-emerald-600" /> Vessels & Plates Kit
                </span>
                <span className="font-bold text-slate-900">
                  {logistics.selectedVessels
                    .reduce((s, v) => s + v.quantity, 0)
                    .toLocaleString("en-IN")}{" "}
                  Units
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("logistics")}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white py-1.5 text-[11px] font-bold text-teal-700 hover:bg-teal-50"
              >
                Customize Crew, Transport & Vessels
              </button>
            </div>

            {canSeeFinancials ? (
              <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Menu Subtotal</span>
                  <span>{formatINR(pricingBreakdown.menuSubtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Crew ({totalPeopleInvolved} staff)</span>
                  <span>{formatINR(pricingBreakdown.crewCost)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Transport ({logistics.selectedVehicleIds.length} vans)</span>
                  <span>{formatINR(pricingBreakdown.transportCost)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Vessels & Tableware</span>
                  <span>{formatINR(pricingBreakdown.vesselRentalCost)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Catering GST (5%)</span>
                  <span>{formatINR(pricingBreakdown.gstAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                  <span>Order Total</span>
                  <span className="text-teal-700">{formatINR(pricingBreakdown.grandTotal)}</span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-500">
                Pricing breakdown hidden under Sub-Admin RBAC. You can still prepare & dispatch the operational manifest.
              </div>
            )}

            <button
              type="button"
              disabled={cartPackages.length === 0}
              onClick={() => setIsCheckoutOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Proceed to Checkout & Payment →
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Confirm Removal"
        itemName={pendingDelete?.label || ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
