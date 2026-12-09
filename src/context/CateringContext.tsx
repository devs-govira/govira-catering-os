"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  computeRecommendedLogistics,
  CUSTOM_DISH_CATALOG,
  INITIAL_COUNTERS,
  INITIAL_KITCHENS,
  INITIAL_MENU_PACKAGES,
  INITIAL_ORDERS,
  INITIAL_PURCHASES,
  INITIAL_SETTLEMENTS,
  INITIAL_STAFF,
  INITIAL_SUPPLIERS,
  INITIAL_TRANSFERS,
  INITIAL_VEHICLES,
  INITIAL_VESSELS_INVENTORY,
} from "@/data/cateringData";
import {
  removeVehicleFromLogistics,
  removeVesselFromLogistics,
} from "@/lib/cateringMath";
import { isValidUserRole, ROLE_CONFIGS } from "@/lib/rbac";
import {
  CartLogisticsConfig,
  CartPackageItem,
  CashSettlement,
  CateringOrder,
  DishItem,
  KitchenBranch,
  MenuPackage,
  NavSectionId,
  PurchaseOrder,
  ServiceCounter,
  StaffMember,
  StockTransfer,
  Supplier,
  TransportVehicle,
  UserRole,
  VesselInventoryItem,
} from "@/types/catering";

export interface CheckoutInput {
  clientName: string;
  clientPhone: string;
  eventDate: string;
  mealSlot: CateringOrder["mealSlot"];
  eventType: CateringOrder["eventType"];
  venueName: string;
  venueAddress: string;
  kitchenBranch: string;
  promoCode: string;
  paymentPlan: CateringOrder["paymentPlan"];
  paymentMethod: CateringOrder["paymentMethod"];
}

interface CateringContextValue {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  activeSection: NavSectionId;
  setActiveSection: (section: NavSectionId) => void;

  // Menus & Custom Dishes CRUD
  menus: MenuPackage[];
  addCustomMenuPackage: (pkg: MenuPackage) => void;
  updateMenuPackage: (pkg: MenuPackage) => void;
  deleteMenuPackage: (id: string) => void;
  customDishes: DishItem[];
  addCustomDish: (dish: DishItem) => void;
  deleteCustomDish: (id: string) => void;

  // Vessels & Inventory CRUD
  vessels: VesselInventoryItem[];
  addVesselItem: (item: VesselInventoryItem) => void;
  updateVesselItem: (item: VesselInventoryItem) => void;
  deleteVesselItem: (id: string) => void;
  adjustVesselStock: (vesselId: string, delta: number) => void;

  // Transport Vehicles CRUD
  vehicles: TransportVehicle[];
  addVehicle: (vehicle: TransportVehicle) => void;
  updateVehicle: (vehicle: TransportVehicle) => void;
  deleteVehicle: (id: string) => void;

  // Staff & Crew CRUD
  staff: StaffMember[];
  addStaffMember: (member: StaffMember) => void;
  updateStaffMember: (member: StaffMember) => void;
  deleteStaffMember: (id: string) => void;

  // Kitchens CRUD
  kitchens: KitchenBranch[];
  addKitchenBranch: (branch: KitchenBranch) => void;
  updateKitchenBranch: (branch: KitchenBranch) => void;
  deleteKitchenBranch: (id: string) => void;

  // Service Counters CRUD
  counters: ServiceCounter[];
  addServiceCounter: (counter: ServiceCounter) => void;
  updateServiceCounter: (counter: ServiceCounter) => void;
  deleteServiceCounter: (id: string) => void;

  // Orders CRUD
  orders: CateringOrder[];
  updateOrder: (order: CateringOrder) => void;
  updateOrderStatus: (orderId: string, status: CateringOrder["status"]) => void;
  deleteOrder: (id: string) => void;

  // Purchases CRUD
  purchases: PurchaseOrder[];
  addPurchaseOrder: (po: PurchaseOrder) => void;
  updatePurchaseOrder: (po: PurchaseOrder) => void;
  approvePurchaseOrder: (poId: string) => void;
  deletePurchaseOrder: (id: string) => void;

  // Suppliers CRUD
  suppliers: Supplier[];
  addSupplier: (supplier: Supplier) => void;
  updateSupplier: (supplier: Supplier) => void;
  deleteSupplier: (id: string) => void;

  // Stock Transfers CRUD
  transfers: StockTransfer[];
  addStockTransfer: (transfer: StockTransfer) => void;
  updateStockTransfer: (transfer: StockTransfer) => void;
  updateTransferStatus: (transferId: string, status: StockTransfer["status"]) => void;
  deleteStockTransfer: (id: string) => void;

  // Cash Settlements CRUD
  settlements: CashSettlement[];
  addCashSettlement: (settlement: CashSettlement) => void;
  toggleSettlementStatus: (id: string) => void;
  deleteCashSettlement: (id: string) => void;

  // Amazon-style Cart & Logistics
  cartPackages: CartPackageItem[];
  logistics: CartLogisticsConfig;
  totalCartPlates: number;
  totalPeopleInvolved: number;
  pricingBreakdown: {
    menuSubtotal: number;
    crewCost: number;
    transportCost: number;
    vesselRentalCost: number;
    gstAmount: number;
    grandTotal: number;
  };
  addPackageToCart: (pkg: MenuPackage, plates?: number, customNotes?: string) => void;
  updateCartItemPlates: (cartItemId: string, plates: number) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
  autoScaleLogistics: (plates?: number) => void;
  updateCrewCount: (roleId: string, count: number) => void;
  addCustomCrewRole: (roleName: string, count: number, ratePerEvent: number) => void;
  removeCrewRole: (roleId: string) => void;
  toggleVehicle: (vehicleId: string) => void;
  setDistanceKm: (km: number) => void;
  updateVesselQty: (vesselId: string, qty: number) => void;

  // Drawers & Modals
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  lastConfirmedOrder: CateringOrder | null;
  setLastConfirmedOrder: (order: CateringOrder | null) => void;
  placeOrder: (input: CheckoutInput) => CateringOrder | null;
  resetDemoData: () => void;
}

const CateringContext = createContext<CateringContextValue | null>(null);

const STORAGE_KEY = "govira-catering-os-state-v2";
const ROLE_STORAGE_KEY = "govira-catering-os-demo-role-v1";

export function CateringProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRoleState] = useState<UserRole>("super_admin");
  const [activeSection, setActiveSectionState] = useState<NavSectionId>("overview");

  const [menus, setMenus] = useState<MenuPackage[]>(INITIAL_MENU_PACKAGES);
  const [customDishes, setCustomDishes] = useState<DishItem[]>(CUSTOM_DISH_CATALOG);
  const [vessels, setVessels] = useState<VesselInventoryItem[]>(INITIAL_VESSELS_INVENTORY);
  const [vehicles, setVehicles] = useState<TransportVehicle[]>(INITIAL_VEHICLES);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [kitchens, setKitchens] = useState<KitchenBranch[]>(INITIAL_KITCHENS);
  const [counters, setCounters] = useState<ServiceCounter[]>(INITIAL_COUNTERS);
  const [orders, setOrders] = useState<CateringOrder[]>(INITIAL_ORDERS);
  const [purchases, setPurchases] = useState<PurchaseOrder[]>(INITIAL_PURCHASES);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [transfers, setTransfers] = useState<StockTransfer[]>(INITIAL_TRANSFERS);
  const [settlements, setSettlements] = useState<CashSettlement[]>(INITIAL_SETTLEMENTS);

  const defaultCartPkg: CartPackageItem = {
    cartItemId: "ci-default-1",
    packageId: INITIAL_MENU_PACKAGES[2].id,
    name: INITIAL_MENU_PACKAGES[2].name,
    tier: INITIAL_MENU_PACKAGES[2].tier,
    dietary: INITIAL_MENU_PACKAGES[2].dietary,
    pricePerPlate: INITIAL_MENU_PACKAGES[2].pricePerPlate,
    plates: 150,
    items: INITIAL_MENU_PACKAGES[2].items,
  };

  const [cartPackages, setCartPackages] = useState<CartPackageItem[]>([defaultCartPkg]);
  const initialLog = computeRecommendedLogistics(150);
  const [logistics, setLogistics] = useState<CartLogisticsConfig>({
    crew: initialLog.crew,
    selectedVehicleIds: initialLog.vehicleIds,
    estimatedDistanceKm: 12,
    selectedVessels: initialLog.vessels,
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<CateringOrder | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedRole = localStorage.getItem(ROLE_STORAGE_KEY);
      if (isValidUserRole(savedRole)) {
        setActiveRoleState(savedRole);
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.menus) setMenus(parsed.menus);
        if (parsed.customDishes) setCustomDishes(parsed.customDishes);
        if (parsed.vessels) setVessels(parsed.vessels);
        if (parsed.vehicles) setVehicles(parsed.vehicles);
        if (parsed.staff) setStaff(parsed.staff);
        if (parsed.kitchens) setKitchens(parsed.kitchens);
        if (parsed.counters) setCounters(parsed.counters);
        if (parsed.orders) setOrders(parsed.orders);
        if (parsed.purchases) setPurchases(parsed.purchases);
        if (parsed.suppliers) setSuppliers(parsed.suppliers);
        if (parsed.transfers) setTransfers(parsed.transfers);
        if (parsed.settlements) setSettlements(parsed.settlements);
        if (parsed.cartPackages) setCartPackages(parsed.cartPackages);
        if (parsed.logistics) setLogistics(parsed.logistics);
      }
    } catch {
      // Fall back cleanly to initial state if storage is malformed
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, activeRole);
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, activeRole]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          menus,
          customDishes,
          vessels,
          vehicles,
          staff,
          kitchens,
          counters,
          orders,
          purchases,
          suppliers,
          transfers,
          settlements,
          cartPackages,
          logistics,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hydrated,
    menus,
    customDishes,
    vessels,
    vehicles,
    staff,
    kitchens,
    counters,
    orders,
    purchases,
    suppliers,
    transfers,
    settlements,
    cartPackages,
    logistics,
  ]);

  const setActiveRole = (role: UserRole) => {
    const safeRole: UserRole = isValidUserRole(role) ? role : "super_admin";
    setActiveRoleState(safeRole);
    const allowed = ROLE_CONFIGS[safeRole].allowedSections;
    if (!allowed.includes(activeSection)) {
      setActiveSectionState("overview");
    }
  };

  const setActiveSection = (section: NavSectionId) => {
    const allowed = ROLE_CONFIGS[activeRole].allowedSections;
    if (allowed.includes(section)) {
      setActiveSectionState(section);
    }
  };

  const totalCartPlates = useMemo(
    () => cartPackages.reduce((sum, item) => sum + item.plates, 0),
    [cartPackages]
  );

  const totalPeopleInvolved = useMemo(
    () => logistics.crew.reduce((sum, c) => sum + c.count, 0),
    [logistics.crew]
  );

  const pricingBreakdown = useMemo(() => {
    const menuSubtotal = cartPackages.reduce((sum, item) => sum + item.pricePerPlate * item.plates, 0);
    const crewCost = logistics.crew.reduce((sum, c) => sum + c.count * c.ratePerEvent, 0);
    const transportCost = logistics.selectedVehicleIds.reduce((sum, vid) => {
      const veh = vehicles.find((v) => v.id === vid);
      if (!veh) return sum;
      return sum + veh.baseFee + veh.perKmRate * logistics.estimatedDistanceKm;
    }, 0);
    const vesselRentalCost = logistics.selectedVessels.reduce((sum, v) => {
      const exists = vessels.some((inv) => inv.id === v.vesselId);
      return exists ? sum + v.quantity * v.rentalRate : sum;
    }, 0);
    const taxable = menuSubtotal + crewCost + transportCost + vesselRentalCost;
    const gstAmount = Math.round(taxable * 0.05);
    const grandTotal = taxable + gstAmount;
    return {
      menuSubtotal,
      crewCost,
      transportCost,
      vesselRentalCost,
      gstAmount,
      grandTotal,
    };
  }, [cartPackages, logistics, vehicles, vessels]);

  const autoScaleLogistics = (platesOverride?: number) => {
    const plates = platesOverride ?? (totalCartPlates || 100);
    const rec = computeRecommendedLogistics(plates);
    const validVehicleIds = rec.vehicleIds.filter((vid) => vehicles.some((v) => v.id === vid));
    const validVessels = rec.vessels.filter((rv) => vessels.some((v) => v.id === rv.vesselId));
    setLogistics((prev) => ({
      ...prev,
      crew: rec.crew,
      selectedVehicleIds: validVehicleIds,
      selectedVessels: validVessels,
    }));
  };

  const addPackageToCart = (pkg: MenuPackage, plates?: number, customNotes?: string) => {
    const qty = Math.max(1, Math.round(plates ?? pkg.minPlates));
    setCartPackages((prev) => {
      const existing = prev.find((i) => i.packageId === pkg.id && !customNotes);
      let next: CartPackageItem[];
      if (existing) {
        next = prev.map((i) =>
          i.cartItemId === existing.cartItemId ? { ...i, plates: i.plates + qty } : i
        );
      } else {
        next = [
          ...prev,
          {
            cartItemId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            packageId: pkg.id,
            name: pkg.name,
            tier: pkg.tier,
            dietary: pkg.dietary,
            pricePerPlate: pkg.pricePerPlate,
            plates: qty,
            items: pkg.items,
            customNotes,
          },
        ];
      }
      const nextTotalPlates = next.reduce((s, x) => s + x.plates, 0);
      const rec = computeRecommendedLogistics(nextTotalPlates);
      const validVehicleIds = rec.vehicleIds.filter((vid) => vehicles.some((v) => v.id === vid));
      const validVessels = rec.vessels.filter((rv) => vessels.some((v) => v.id === rv.vesselId));
      setLogistics((l) => ({
        ...l,
        crew: rec.crew,
        selectedVehicleIds: validVehicleIds,
        selectedVessels: validVessels,
      }));
      return next;
    });
    setIsCartOpen(true);
  };

  const updateCartItemPlates = (cartItemId: string, plates: number) => {
    const safe = Math.max(1, Math.round(plates));
    setCartPackages((prev) =>
      prev.map((i) => (i.cartItemId === cartItemId ? { ...i, plates: safe } : i))
    );
  };

  const removeCartItem = (cartItemId: string) => {
    setCartPackages((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setCartPackages([]);
  };

  const updateCrewCount = (roleId: string, count: number) => {
    setLogistics((prev) => ({
      ...prev,
      crew: prev.crew.map((c) => (c.roleId === roleId ? { ...c, count: Math.max(0, count) } : c)),
    }));
  };

  const addCustomCrewRole = (roleName: string, count: number, ratePerEvent: number) => {
    if (!roleName.trim()) return;
    setLogistics((prev) => ({
      ...prev,
      crew: [
        ...prev.crew,
        {
          roleId: `role-${Date.now()}`,
          roleName: roleName.trim(),
          count: Math.max(1, count),
          ratePerEvent: Math.max(0, ratePerEvent),
        },
      ],
    }));
  };

  const removeCrewRole = (roleId: string) => {
    setLogistics((prev) => ({
      ...prev,
      crew: prev.crew.filter((c) => c.roleId !== roleId),
    }));
  };

  const toggleVehicle = (vehicleId: string) => {
    if (!vehicles.some((v) => v.id === vehicleId)) return;
    setLogistics((prev) => {
      const exists = prev.selectedVehicleIds.includes(vehicleId);
      return {
        ...prev,
        selectedVehicleIds: exists
          ? prev.selectedVehicleIds.filter((id) => id !== vehicleId)
          : [...prev.selectedVehicleIds, vehicleId],
      };
    });
  };

  const setDistanceKm = (km: number) => {
    setLogistics((prev) => ({ ...prev, estimatedDistanceKm: Math.max(1, Math.round(km)) }));
  };

  const updateVesselQty = (vesselId: string, qty: number) => {
    const inv = vessels.find((v) => v.id === vesselId);
    if (!inv) return;
    const maxAvail = Math.max(0, inv.totalStock - inv.inUseAtEvents - inv.damagedOrRepair);
    const clamped = Math.max(0, Math.min(Math.round(qty), maxAvail));
    setLogistics((prev) => {
      const exists = prev.selectedVessels.find((v) => v.vesselId === vesselId);
      if (exists) {
        return {
          ...prev,
          selectedVessels: prev.selectedVessels.map((v) =>
            v.vesselId === vesselId ? { ...v, quantity: clamped } : v
          ),
        };
      }
      return {
        ...prev,
        selectedVessels: [
          ...prev.selectedVessels,
          {
            vesselId: inv.id,
            name: inv.name,
            quantity: clamped,
            rentalRate: inv.rentalRatePerEvent,
          },
        ],
      };
    });
  };

  // Menus & Dishes CRUD
  const addCustomMenuPackage = (pkg: MenuPackage) => setMenus((prev) => [pkg, ...prev]);
  const updateMenuPackage = (pkg: MenuPackage) =>
    setMenus((prev) => prev.map((m) => (m.id === pkg.id ? pkg : m)));
  const deleteMenuPackage = (id: string) => {
    setMenus((prev) => prev.filter((m) => m.id !== id));
    setCartPackages((prev) => prev.filter((c) => c.packageId !== id));
  };

  const addCustomDish = (dish: DishItem) => setCustomDishes((prev) => [dish, ...prev]);
  const deleteCustomDish = (id: string) =>
    setCustomDishes((prev) => prev.filter((d) => d.id !== id));

  // Vessels CRUD (cleans up stale selectedVessels references)
  const addVesselItem = (item: VesselInventoryItem) => setVessels((prev) => [item, ...prev]);
  const updateVesselItem = (item: VesselInventoryItem) =>
    setVessels((prev) => prev.map((v) => (v.id === item.id ? item : v)));
  const deleteVesselItem = (id: string) => {
    setVessels((prev) => prev.filter((v) => v.id !== id));
    setLogistics((prev) => removeVesselFromLogistics(prev, id));
  };
  const adjustVesselStock = (vesselId: string, delta: number) => {
    setVessels((prev) =>
      prev.map((v) =>
        v.id === vesselId ? { ...v, totalStock: Math.max(0, v.totalStock + delta) } : v
      )
    );
  };

  // Vehicles CRUD (cleans up stale selectedVehicleIds references)
  const addVehicle = (vehicle: TransportVehicle) => setVehicles((prev) => [vehicle, ...prev]);
  const updateVehicle = (vehicle: TransportVehicle) =>
    setVehicles((prev) => prev.map((v) => (v.id === vehicle.id ? vehicle : v)));
  const deleteVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    setLogistics((prev) => removeVehicleFromLogistics(prev, id));
  };

  // Staff CRUD
  const addStaffMember = (member: StaffMember) => setStaff((prev) => [member, ...prev]);
  const updateStaffMember = (member: StaffMember) =>
    setStaff((prev) => prev.map((s) => (s.id === member.id ? member : s)));
  const deleteStaffMember = (id: string) =>
    setStaff((prev) => prev.filter((s) => s.id !== id));

  // Kitchens CRUD
  const addKitchenBranch = (branch: KitchenBranch) => setKitchens((prev) => [branch, ...prev]);
  const updateKitchenBranch = (branch: KitchenBranch) =>
    setKitchens((prev) => prev.map((k) => (k.id === branch.id ? branch : k)));
  const deleteKitchenBranch = (id: string) =>
    setKitchens((prev) => prev.filter((k) => k.id !== id));

  // Service Counters CRUD
  const addServiceCounter = (counter: ServiceCounter) => setCounters((prev) => [counter, ...prev]);
  const updateServiceCounter = (counter: ServiceCounter) =>
    setCounters((prev) => prev.map((c) => (c.id === counter.id ? counter : c)));
  const deleteServiceCounter = (id: string) =>
    setCounters((prev) => prev.filter((c) => c.id !== id));

  // Orders CRUD
  const updateOrder = (order: CateringOrder) =>
    setOrders((prev) => prev.map((o) => (o.id === order.id ? order : o)));
  const updateOrderStatus = (orderId: string, status: CateringOrder["status"]) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };
  const deleteOrder = (id: string) => setOrders((prev) => prev.filter((o) => o.id !== id));

  // Purchases CRUD
  const addPurchaseOrder = (po: PurchaseOrder) => setPurchases((prev) => [po, ...prev]);
  const updatePurchaseOrder = (po: PurchaseOrder) =>
    setPurchases((prev) => prev.map((p) => (p.id === po.id ? po : p)));
  const approvePurchaseOrder = (poId: string) => {
    setPurchases((prev) =>
      prev.map((po) => (po.id === poId ? { ...po, status: "Received" } : po))
    );
  };
  const deletePurchaseOrder = (id: string) =>
    setPurchases((prev) => prev.filter((p) => p.id !== id));

  // Suppliers CRUD
  const addSupplier = (supplier: Supplier) => setSuppliers((prev) => [supplier, ...prev]);
  const updateSupplier = (supplier: Supplier) =>
    setSuppliers((prev) => prev.map((s) => (s.id === supplier.id ? supplier : s)));
  const deleteSupplier = (id: string) =>
    setSuppliers((prev) => prev.filter((s) => s.id !== id));

  // Transfers CRUD
  const addStockTransfer = (transfer: StockTransfer) => setTransfers((prev) => [transfer, ...prev]);
  const updateStockTransfer = (transfer: StockTransfer) =>
    setTransfers((prev) => prev.map((t) => (t.id === transfer.id ? transfer : t)));
  const updateTransferStatus = (transferId: string, status: StockTransfer["status"]) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === transferId ? { ...t, status } : t))
    );
  };
  const deleteStockTransfer = (id: string) =>
    setTransfers((prev) => prev.filter((t) => t.id !== id));

  // Settlements CRUD
  const addCashSettlement = (settlement: CashSettlement) =>
    setSettlements((prev) => [settlement, ...prev]);
  const toggleSettlementStatus = (id: string) =>
    setSettlements((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: s.status === "Settled" ? "Pending Verification" : "Settled",
            }
          : s
      )
    );
  const deleteCashSettlement = (id: string) =>
    setSettlements((prev) => prev.filter((s) => s.id !== id));

  const placeOrder = (input: CheckoutInput): CateringOrder | null => {
    if (cartPackages.length === 0 || totalCartPlates <= 0) {
      return null;
    }

    const orderSeq = 1045 + orders.length;
    const orderNumber = `GC-2026-${orderSeq}`;
    const promoDiscount =
      input.promoCode.trim().toUpperCase() === "GOVIRA10"
        ? Math.round(pricingBreakdown.menuSubtotal * 0.1)
        : 0;
    const taxable = Math.max(
      0,
      pricingBreakdown.menuSubtotal +
        pricingBreakdown.crewCost +
        pricingBreakdown.transportCost +
        pricingBreakdown.vesselRentalCost -
        promoDiscount
    );
    const gstAmount = Math.round(taxable * 0.05);
    const grandTotal = taxable + gstAmount;
    const amountPaid =
      input.paymentPlan === "Full Payment"
        ? grandTotal
        : input.paymentPlan === "40% Booking Advance"
          ? Math.round(grandTotal * 0.4)
          : 0;
    const estimatedProfit = Math.round(grandTotal * 0.38);

    const validVehicleIds = logistics.selectedVehicleIds.filter((id) =>
      vehicles.some((v) => v.id === id)
    );
    const validVessels = logistics.selectedVessels.filter(
      (v) => v.quantity > 0 && vessels.some((inv) => inv.id === v.vesselId)
    );

    const newOrder: CateringOrder = {
      id: `ord-${Date.now()}`,
      orderNumber,
      createdAt: new Date().toISOString(),
      eventDate: input.eventDate,
      mealSlot: input.mealSlot,
      eventType: input.eventType,
      clientName: input.clientName.trim(),
      clientPhone: input.clientPhone.trim(),
      venueName: input.venueName.trim(),
      venueAddress: input.venueAddress.trim(),
      kitchenBranch: input.kitchenBranch,
      totalPlates: totalCartPlates,
      packages: [...cartPackages],
      crew: [...logistics.crew],
      totalPeopleInvolved,
      vehicleIds: validVehicleIds,
      distanceKm: logistics.estimatedDistanceKm,
      vessels: validVessels,
      menuSubtotal: pricingBreakdown.menuSubtotal,
      crewCost: pricingBreakdown.crewCost,
      transportCost: pricingBreakdown.transportCost,
      vesselRentalCost: pricingBreakdown.vesselRentalCost,
      discountAmount: promoDiscount,
      gstAmount,
      grandTotal,
      estimatedProfit,
      amountPaid,
      paymentPlan: input.paymentPlan,
      paymentMethod: input.paymentMethod,
      status: "Confirmed",
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (amountPaid > 0) {
      const settlement: CashSettlement = {
        id: `cs-${Date.now()}`,
        orderNumber,
        clientName: input.clientName.trim(),
        date: new Date().toISOString().slice(0, 10),
        type: input.paymentPlan === "Full Payment" ? "Full Payment" : "40% Advance",
        method:
          input.paymentMethod === "NetBanking"
            ? "NEFT / NetBanking"
            : input.paymentMethod === "Corporate Card"
              ? "Card"
              : input.paymentMethod,
        amount: amountPaid,
        receivedBy: ROLE_CONFIGS[activeRole].personName,
        status: "Settled",
      };
      setSettlements((prev) => [settlement, ...prev]);
    }

    const firstVehicle = vehicles.find((v) => v.id === validVehicleIds[0]);
    const totalVesselUnits = validVessels.reduce((s, v) => s + v.quantity, 0);
    const newTransfer: StockTransfer = {
      id: `tr-${Date.now()}`,
      transferCode: `TRF-2026-${311 + transfers.length}`,
      fromLocation: input.kitchenBranch,
      toVenueOrHub: input.venueName.trim(),
      orderNumber,
      itemsCount: totalVesselUnits,
      vesselsSummary:
        validVessels
          .slice(0, 3)
          .map((v) => `${v.quantity} ${v.name.split(" ")[0]}`)
          .join(", ") || "Standard Event Kit",
      vehicleNumber: firstVehicle ? firstVehicle.vehicleNumber : "AP 39 GC 1104",
      dispatchedBy: ROLE_CONFIGS[activeRole].personName,
      dispatchTime: `${input.eventDate} (${input.mealSlot})`,
      returnExpectedTime: "Post-Event +4 hrs",
      status: "Dispatched",
    };
    setTransfers((prev) => [newTransfer, ...prev]);

    setVessels((prev) =>
      prev.map((inv) => {
        const booked = validVessels.find((v) => v.vesselId === inv.id);
        if (!booked) return inv;
        return { ...inv, inUseAtEvents: inv.inUseAtEvents + booked.quantity };
      })
    );

    setVehicles((prev) =>
      prev.map((veh) =>
        validVehicleIds.includes(veh.id) ? { ...veh, status: "En Route" } : veh
      )
    );

    setCartPackages([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setLastConfirmedOrder(newOrder);
    return newOrder;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setMenus(INITIAL_MENU_PACKAGES);
    setCustomDishes(CUSTOM_DISH_CATALOG);
    setVessels(INITIAL_VESSELS_INVENTORY);
    setVehicles(INITIAL_VEHICLES);
    setStaff(INITIAL_STAFF);
    setKitchens(INITIAL_KITCHENS);
    setCounters(INITIAL_COUNTERS);
    setOrders(INITIAL_ORDERS);
    setPurchases(INITIAL_PURCHASES);
    setSuppliers(INITIAL_SUPPLIERS);
    setTransfers(INITIAL_TRANSFERS);
    setSettlements(INITIAL_SETTLEMENTS);
    setCartPackages([defaultCartPkg]);
    const rec = computeRecommendedLogistics(150);
    setLogistics({
      crew: rec.crew,
      selectedVehicleIds: rec.vehicleIds,
      estimatedDistanceKm: 12,
      selectedVessels: rec.vessels,
    });
    setLastConfirmedOrder(null);
  };

  return (
    <CateringContext.Provider
      value={{
        activeRole,
        setActiveRole,
        activeSection,
        setActiveSection,
        menus,
        addCustomMenuPackage,
        updateMenuPackage,
        deleteMenuPackage,
        customDishes,
        addCustomDish,
        deleteCustomDish,
        vessels,
        addVesselItem,
        updateVesselItem,
        deleteVesselItem,
        adjustVesselStock,
        vehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        staff,
        addStaffMember,
        updateStaffMember,
        deleteStaffMember,
        kitchens,
        addKitchenBranch,
        updateKitchenBranch,
        deleteKitchenBranch,
        counters,
        addServiceCounter,
        updateServiceCounter,
        deleteServiceCounter,
        orders,
        updateOrder,
        updateOrderStatus,
        deleteOrder,
        purchases,
        addPurchaseOrder,
        updatePurchaseOrder,
        approvePurchaseOrder,
        deletePurchaseOrder,
        suppliers,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        transfers,
        addStockTransfer,
        updateStockTransfer,
        updateTransferStatus,
        deleteStockTransfer,
        settlements,
        addCashSettlement,
        toggleSettlementStatus,
        deleteCashSettlement,
        cartPackages,
        logistics,
        totalCartPlates,
        totalPeopleInvolved,
        pricingBreakdown,
        addPackageToCart,
        updateCartItemPlates,
        removeCartItem,
        clearCart,
        autoScaleLogistics,
        updateCrewCount,
        addCustomCrewRole,
        removeCrewRole,
        toggleVehicle,
        setDistanceKm,
        updateVesselQty,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        lastConfirmedOrder,
        setLastConfirmedOrder,
        placeOrder,
        resetDemoData,
      }}
    >
      {children}
    </CateringContext.Provider>
  );
}

export function useCatering() {
  const ctx = useContext(CateringContext);
  if (!ctx) throw new Error("useCatering must be used inside CateringProvider");
  return ctx;
}
