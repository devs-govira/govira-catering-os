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
  Truck,
  Users,
  UtensilsCrossed,
  Wand2,
} from "lucide-react";
import { useCatering } from "@/context/CateringContext";
import { CUSTOM_DISH_CATALOG } from "@/data/cateringData";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";
import { DietaryType, MenuPackage, MenuTier } from "@/types/catering";

export function OrderBuilderView() {
  const {
    activeRole,
    menus,
    addCustomMenuPackage,
    vessels,
    vehicles,
    cartPackages,
    logistics,
    totalCartPlates,
    totalPeopleInvolved,
    pricingBreakdown,
    addPackageToCart,
    updateCartItemPlates,
    autoScaleLogistics,
    updateCrewCount,
    toggleVehicle,
    setDistanceKm,
    updateVesselQty,
    setIsCartOpen,
    setIsCheckoutOpen,
  } = useCatering();

  const roleConfig = ROLE_CONFIGS[activeRole];
  const [selectedTier, setSelectedTier] = useState<"All" | MenuTier>("All");
  const [selectedDietary, setSelectedDietary] = useState<"All" | DietaryType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [quickPlatesMap, setQuickPlatesMap] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<"menus" | "custom" | "logistics">("menus");

  // Custom Menu Builder state
  const [customName, setCustomName] = useState("Govira Signature Custom Feast");
  const [selectedDishIds, setSelectedDishIds] = useState<string[]>([
    "d-st-2",
    "d-mc-1",
    "d-br-2",
    "d-rd-1",
    "d-ds-2",
    "d-bv-1",
  ]);
  const [customPlates, setCustomPlates] = useState(250);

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
    () => CUSTOM_DISH_CATALOG.filter((d) => selectedDishIds.includes(d.id)),
    [selectedDishIds]
  );

  const customPerPlatePrice = useMemo(
    () => Math.max(199, selectedDishes.reduce((s, d) => s + d.pricePerPlate, 0)),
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

  const handleAddCustomToCart = () => {
    if (selectedDishes.length === 0) return;
    const customPkg: MenuPackage = {
      id: `pkg-custom-${Date.now()}`,
      name: customName.trim() || "Govira Custom Catering Menu",
      tier: "Custom",
      tagline: `Bespoke ${selectedDishes.length}-dish custom spread built in Order Studio`,
      dietary: customDietary,
      pricePerPlate: customPerPlatePrice,
      minPlates: 50,
      rating: 5.0,
      ordersCount: 1,
      items: selectedDishes.map((d) => d.name),
      prepLeadHours: 8,
      marginPercent: 42,
      accentColor: "from-amber-500/20 to-slate-900/60",
    };
    addCustomMenuPackage(customPkg);
    addPackageToCart(customPkg, customPlates, "Built via Custom Menu Studio");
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

  return (
    <div className="space-y-6">
      {/* Top Hero Strip */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-teal-500/25 bg-gradient-to-r from-[#0B172A] via-[#0D1B2E] to-[#0A1F24] p-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              LIVE ORDERING
            </span>
            <span className="text-xs font-semibold text-teal-400">
              Amazon-Style Catering Configurator & Checkout
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-bold text-white sm:text-xl">
            1. Select Menu (Basic / Starter / Premium / Custom) → 2. Set Plates, Crew, Transport & Vessels → 3. Checkout & Pay
          </h2>
        </div>

        {/* Mode Tabs */}
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            onClick={() => setActiveTab("menus")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "menus"
                ? "bg-teal-500 text-slate-950"
                : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <UtensilsCrossed className="h-3.5 w-3.5" />
            Menu Packages
          </button>
          <button
            onClick={() => setActiveTab("custom")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "custom"
                ? "bg-amber-500 text-slate-950"
                : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            Build Custom Menu
          </button>
          <button
            onClick={() => setActiveTab("logistics")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "logistics"
                ? "bg-sky-500 text-slate-950"
                : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            Plates, Crew, Transport & Vessels
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Main Workspace (8 cols) */}
        <div className="space-y-6 xl:col-span-8">
          {activeTab === "menus" && (
            <>
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0D1526] p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["All", "Basic", "Starter", "Premium", "Custom"] as const).map((tier) => (
                    <button
                      key={tier}
                      onClick={() => {
                        if (tier === "Custom") {
                          setActiveTab("custom");
                        } else {
                          setSelectedTier(tier);
                        }
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        selectedTier === tier
                          ? "bg-teal-500 text-slate-950"
                          : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {tier === "Custom" ? "Custom (+ Build)" : tier}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedDietary}
                    onChange={(e) => setSelectedDietary(e.target.value as "All" | DietaryType)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
                  >
                    <option value="All">All Dietary</option>
                    <option value="Veg">Pure Veg</option>
                    <option value="Veg & Non-Veg">Veg & Non-Veg</option>
                    <option value="Jain Friendly">Jain Friendly</option>
                  </select>

                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search biryani, chaat..."
                      className="w-44 rounded-lg border border-slate-700 bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Product Grid (Amazon style cards) */}
              <div className="grid gap-4 md:grid-cols-2">
                {filteredMenus.map((pkg) => {
                  const chosenPlates = quickPlatesMap[pkg.id] ?? pkg.minPlates;
                  const inCart = cartPackages.some((c) => c.packageId === pkg.id);
                  return (
                    <div
                      key={pkg.id}
                      className={`flex flex-col justify-between rounded-2xl border border-slate-800 bg-gradient-to-br ${pkg.accentColor} p-5 transition hover:border-teal-500/40`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                pkg.tier === "Premium"
                                  ? "bg-teal-500/20 text-teal-300"
                                  : pkg.tier === "Starter"
                                    ? "bg-sky-500/20 text-sky-300"
                                    : pkg.tier === "Custom"
                                      ? "bg-amber-500/20 text-amber-300"
                                      : "bg-slate-700 text-slate-200"
                              }`}
                            >
                              {pkg.tier}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                                pkg.dietary === "Veg" || pkg.dietary === "Jain Friendly"
                                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                                  : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                              }`}
                            >
                              {pkg.dietary}
                            </span>
                            {pkg.popular && (
                              <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                                Bestseller
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-xs font-semibold text-amber-400">
                            <Star className="h-3.5 w-3.5 fill-amber-400" />
                            {pkg.rating}
                          </div>
                        </div>

                        <h3 className="mt-3 text-base font-bold text-white">{pkg.name}</h3>
                        <p className="mt-1 text-xs text-slate-400">{pkg.tagline}</p>

                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="text-2xl font-extrabold text-teal-300">
                            {formatINR(pkg.pricePerPlate)}
                          </span>
                          <span className="text-xs text-slate-400">/ plate</span>
                          <span className="ml-auto text-[11px] text-slate-400">
                            Min {pkg.minPlates} plates
                          </span>
                        </div>

                        <ul className="mt-3 space-y-1.5 border-t border-slate-800/80 pt-3 text-xs text-slate-300">
                          {pkg.items.slice(0, 5).map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                          {pkg.items.length > 5 && (
                            <li className="pl-5 text-[11px] font-medium text-teal-400">
                              + {pkg.items.length - 5} more signature items included
                            </li>
                          )}
                        </ul>
                      </div>

                      {/* Plates Selector + Add to Cart */}
                      <div className="mt-4 space-y-3 border-t border-slate-800/80 pt-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-300">No. of Plates:</span>
                          <div className="flex items-center gap-1.5">
                            {[100, 250, 500].map((preset) => (
                              <button
                                key={preset}
                                onClick={() =>
                                  setQuickPlatesMap((prev) => ({ ...prev, [pkg.id]: preset }))
                                }
                                className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                                  chosenPlates === preset
                                    ? "bg-teal-500/25 text-teal-300 ring-1 ring-teal-500/50"
                                    : "bg-slate-800 text-slate-400 hover:text-white"
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                            <input
                              type="number"
                              min={25}
                              step={25}
                              value={chosenPlates}
                              onChange={(e) =>
                                setQuickPlatesMap((prev) => ({
                                  ...prev,
                                  [pkg.id]: Math.max(25, Number(e.target.value) || 25),
                                }))
                              }
                              className="w-16 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-center text-xs font-bold text-white"
                            />
                          </div>
                        </div>

                        <button
                          onClick={() => addPackageToCart(pkg, chosenPlates)}
                          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                            inCart
                              ? "border border-teal-500/50 bg-teal-500/15 text-teal-300 hover:bg-teal-500/25"
                              : "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/10 hover:brightness-110"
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
            </>
          )}

          {activeTab === "custom" && (
            <div className="space-y-5 rounded-2xl border border-amber-500/30 bg-[#0D1526] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    <h3 className="text-base font-bold text-white">
                      Govira Custom Menu Studio
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Handpick starters, biryanis, curries, live counters & desserts — rate calculates per plate live
                  </p>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-right">
                  <div className="text-[11px] text-amber-200">Custom Per-Plate Rate</div>
                  <div className="text-xl font-extrabold text-amber-400">
                    {formatINR(customPerPlatePrice)}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Custom Package Name
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    No. of Plates ({customDietary})
                  </label>
                  <input
                    type="number"
                    min={50}
                    step={25}
                    value={customPlates}
                    onChange={(e) => setCustomPlates(Math.max(50, Number(e.target.value) || 50))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {dishCategories.map((cat) => {
                  const items = CUSTOM_DISH_CATALOG.filter((d) => d.category === cat);
                  return (
                    <div key={cat}>
                      <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                        {cat}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {items.map((dish) => {
                          const checked = selectedDishIds.includes(dish.id);
                          return (
                            <button
                              key={dish.id}
                              onClick={() => toggleDish(dish.id)}
                              className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                                checked
                                  ? "border-teal-500/60 bg-teal-500/10 text-white"
                                  : "border-slate-800 bg-[#080D18] text-slate-300 hover:border-slate-700"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`h-2.5 w-2.5 rounded-full ${
                                    dish.isVeg ? "bg-emerald-400" : "bg-rose-400"
                                  }`}
                                />
                                <span className="font-medium">{dish.name}</span>
                              </div>
                              <span className="font-bold text-teal-300">
                                +{formatINR(dish.pricePerPlate)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handleAddCustomToCart}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-bold text-slate-950 hover:brightness-110"
              >
                <ShoppingCart className="h-4 w-4" />
                Add Custom Menu ({selectedDishes.length} Dishes × {customPlates} Plates) to Cart
              </button>
            </div>
          )}

          {activeTab === "logistics" && (
            <div className="space-y-6">
              {/* 2. No of Plates Master Scaler */}
              <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      No. of Plates & Auto-Scale Engine
                    </h3>
                    <p className="text-xs text-slate-400">
                      Current Cart Total: <strong className="text-teal-300">{totalCartPlates} Plates</strong>. Adjust cart plates or auto-compute recommended staff, vehicles & vessels.
                    </p>
                  </div>
                  <button
                    onClick={() => autoScaleLogistics(totalCartPlates || 250)}
                    className="rounded-xl border border-teal-500/40 bg-teal-500/15 px-3.5 py-2 text-xs font-bold text-teal-300 hover:bg-teal-500/25"
                  >
                    Auto-Sync Crew, Vans & Vessels
                  </button>
                </div>

                {cartPackages.length > 0 && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {cartPackages.map((cp) => (
                      <div
                        key={cp.cartItemId}
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080D18] p-3"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="truncate text-xs font-bold text-white">{cp.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {cp.tier} • {formatINR(cp.pricePerPlate)}/plate
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateCartItemPlates(cp.cartItemId, cp.plates - 25)}
                            className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-12 text-center text-xs font-bold text-teal-300">
                            {cp.plates}
                          </span>
                          <button
                            onClick={() => updateCartItemPlates(cp.cartItemId, cp.plates + 25)}
                            className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. People Involved */}
              <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-teal-400" />
                    <h3 className="text-sm font-bold text-white">
                      People Involved ({totalPeopleInvolved} Staff Assigned)
                    </h3>
                  </div>
                  {roleConfig.canViewRevenue && (
                    <span className="text-xs font-bold text-teal-300">
                      Crew Cost: {formatINR(pricingBreakdown.crewCost)}
                    </span>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {logistics.crew.map((member) => (
                    <div
                      key={member.roleId}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080D18] p-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{member.roleName}</div>
                        <div className="text-[11px] text-slate-400">
                          {roleConfig.canViewRevenue
                            ? `${formatINR(member.ratePerEvent)} / person`
                            : "Standard event shift"}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCrewCount(member.roleId, member.count - 1)}
                          className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold text-white">
                          {member.count}
                        </span>
                        <button
                          onClick={() => updateCrewCount(member.roleId, member.count + 1)}
                          className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Transport */}
              <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-sky-400" />
                    <h3 className="text-sm font-bold text-white">
                      Transport Fleet ({logistics.selectedVehicleIds.length} Vehicles Selected)
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400">Round-Trip Distance (km):</span>
                    <input
                      type="number"
                      min={1}
                      value={logistics.estimatedDistanceKm}
                      onChange={(e) => setDistanceKm(Number(e.target.value) || 1)}
                      className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-center font-bold text-white"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {vehicles.map((v) => {
                    const selected = logistics.selectedVehicleIds.includes(v.id);
                    const tripCost = v.baseFee + v.perKmRate * logistics.estimatedDistanceKm;
                    return (
                      <button
                        key={v.id}
                        onClick={() => toggleVehicle(v.id)}
                        className={`flex items-start justify-between rounded-xl border p-3.5 text-left transition ${
                          selected
                            ? "border-sky-500/60 bg-sky-500/10"
                            : "border-slate-800 bg-[#080D18] hover:border-slate-700"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold text-white">{v.name}</div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {v.vehicleNumber} • Up to {v.plateCapacity} plates • Driver: {v.driverName}
                          </div>
                          {roleConfig.canViewRevenue && (
                            <div className="mt-1.5 text-xs font-semibold text-sky-300">
                              Est. {formatINR(tripCost)}
                            </div>
                          )}
                        </div>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            selected ? "bg-sky-500 text-slate-950" : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {selected ? "Selected" : "Select"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Vessels */}
              <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-white">
                      Vessels, Chafing Dishes & Tableware Kit
                    </h3>
                  </div>
                  {roleConfig.canViewRevenue && (
                    <span className="text-xs font-bold text-amber-300">
                      Vessel Rental: {formatINR(pricingBreakdown.vesselRentalCost)}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  {vessels
                    .filter((v) => v.category !== "Raw Ingredient")
                    .map((inv) => {
                      const avail = inv.totalStock - inv.inUseAtEvents - inv.damagedOrRepair;
                      const currentQty =
                        logistics.selectedVessels.find((sv) => sv.vesselId === inv.id)?.quantity ?? 0;
                      return (
                        <div
                          key={inv.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#080D18] p-3"
                        >
                          <div>
                            <div className="text-xs font-bold text-white">{inv.name}</div>
                            <div className="text-[11px] text-slate-400">
                              Available: <strong className="text-emerald-300">{avail}</strong> /{" "}
                              {inv.totalStock} {inv.unit}
                              {roleConfig.canViewRevenue &&
                                ` • ${formatINR(inv.rentalRatePerEvent)}/unit`}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                updateVesselQty(inv.id, currentQty - (inv.unit === "Plates" || inv.unit === "Sets" ? 50 : 1))
                              }
                              className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <input
                              type="number"
                              min={0}
                              max={avail}
                              value={currentQty}
                              onChange={(e) => updateVesselQty(inv.id, Number(e.target.value) || 0)}
                              className="w-16 rounded-lg border border-slate-700 bg-slate-900 py-1 text-center text-xs font-bold text-white"
                            />
                            <button
                              onClick={() =>
                                updateVesselQty(inv.id, currentQty + (inv.unit === "Plates" || inv.unit === "Sets" ? 50 : 1))
                              }
                              className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Amazon-Style Order Summary Buy Box (4 cols) */}
        <div className="xl:col-span-4">
          <div className="sticky top-24 space-y-4 rounded-2xl border border-teal-500/30 bg-[#0D1526] p-5 shadow-xl shadow-black/40">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-teal-400" />
                <h3 className="text-sm font-bold text-white">Catering Order Summary</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(true)}
                className="text-xs font-semibold text-teal-400 hover:underline"
              >
                Open Full Cart
              </button>
            </div>

            {cartPackages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
                Your catering cart is empty. Pick a Basic, Starter, Premium, or Custom menu package to begin.
              </div>
            ) : (
              <div className="space-y-2.5">
                {cartPackages.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080D18] px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate font-semibold text-white">{item.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {item.tier} • {item.plates} plates
                      </div>
                    </div>
                    {roleConfig.canViewRevenue && (
                      <div className="shrink-0 font-bold text-teal-300">
                        {formatINR(item.pricePerPlate * item.plates)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 6-Point Catering Logistics Checklist */}
            <div className="space-y-2 rounded-xl border border-slate-800/80 bg-[#080D18] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <UtensilsCrossed className="h-3.5 w-3.5 text-teal-400" /> Total Plates
                </span>
                <span className="font-bold text-white">{totalCartPlates} Plates</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <ChefHat className="h-3.5 w-3.5 text-amber-400" /> People Involved
                </span>
                <span className="font-bold text-white">{totalPeopleInvolved} Crew</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Truck className="h-3.5 w-3.5 text-sky-400" /> Transport Fleet
                </span>
                <span className="font-bold text-white">
                  {logistics.selectedVehicleIds.length} Vans ({logistics.estimatedDistanceKm} km)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Package className="h-3.5 w-3.5 text-emerald-400" /> Vessels & Plates Kit
                </span>
                <span className="font-bold text-white">
                  {logistics.selectedVessels.reduce((s, v) => s + v.quantity, 0).toLocaleString("en-IN")} Units
                </span>
              </div>
              <button
                onClick={() => setActiveTab("logistics")}
                className="mt-1 w-full rounded-lg border border-slate-700 py-1.5 text-[11px] font-semibold text-teal-300 hover:bg-slate-800"
              >
                Customize Crew, Transport & Vessels
              </button>
            </div>

            {roleConfig.canViewRevenue ? (
              <div className="space-y-1.5 border-t border-slate-800 pt-3 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Menu Subtotal</span>
                  <span>{formatINR(pricingBreakdown.menuSubtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Crew ({totalPeopleInvolved} staff)</span>
                  <span>{formatINR(pricingBreakdown.crewCost)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Transport ({logistics.selectedVehicleIds.length} vans)</span>
                  <span>{formatINR(pricingBreakdown.transportCost)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Vessels & Tableware</span>
                  <span>{formatINR(pricingBreakdown.vesselRentalCost)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Catering GST (5%)</span>
                  <span>{formatINR(pricingBreakdown.gstAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-extrabold text-white">
                  <span>Order Total</span>
                  <span className="text-teal-300">{formatINR(pricingBreakdown.grandTotal)}</span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-[11px] text-slate-400">
                Pricing breakdown hidden under Sub-Admin RBAC. You can still prepare & dispatch the operational manifest.
              </div>
            )}

            <button
              disabled={cartPackages.length === 0}
              onClick={() => setIsCheckoutOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Proceed to Checkout & Payment →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
