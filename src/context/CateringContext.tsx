"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  computeRecommendedLogistics,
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
import { ROLE_CONFIGS } from "@/lib/rbac";
import {
  CartLogisticsConfig,
  CartPackageItem,
  CashSettlement,
  CateringOrder,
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

  menus: MenuPackage[];
  addCustomMenuPackage: (pkg: MenuPackage) => void;
  vessels: VesselInventoryItem[];
  adjustVesselStock: (vesselId: string, delta: number) => void;
  vehicles: TransportVehicle[];
  staff: StaffMember[];
  kitchens: KitchenBranch[];
  counters: ServiceCounter[];
  orders: CateringOrder[];
  purchases: PurchaseOrder[];
  approvePurchaseOrder: (poId: string) => void;
  suppliers: Supplier[];
  transfers: StockTransfer[];
  updateTransferStatus: (transferId: string, status: StockTransfer["status"]) => void;
  settlements: CashSettlement[];
  updateOrderStatus: (orderId: string, status: CateringOrder["status"]) => void;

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
  autoScaleLogistics: (plates?: number) => void;
  updateCrewCount: (roleId: string, count: number) => void;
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
  placeOrder: (input: CheckoutInput) => CateringOrder;
  resetDemoData: () => void;
}

const CateringContext = createContext<CateringContextValue | null>(null);

const STORAGE_KEY = "govira-catering-os-state-v1";

export function CateringProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRoleState] = useState<UserRole>("super_admin");
  const [activeSection, setActiveSectionState] = useState<NavSectionId>("overview");

  const [menus, setMenus] = useState<MenuPackage[]>(INITIAL_MENU_PACKAGES);
  const [vessels, setVessels] = useState<VesselInventoryItem[]>(INITIAL_VESSELS_INVENTORY);
  const [vehicles, setVehicles] = useState<TransportVehicle[]>(INITIAL_VEHICLES);
  const [staff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [kitchens] = useState<KitchenBranch[]>(INITIAL_KITCHENS);
  const [counters] = useState<ServiceCounter[]>(INITIAL_COUNTERS);
  const [orders, setOrders] = useState<CateringOrder[]>(INITIAL_ORDERS);
  const [purchases, setPurchases] = useState<PurchaseOrder[]>(INITIAL_PURCHASES);
  const [suppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [transfers, setTransfers] = useState<StockTransfer[]>(INITIAL_TRANSFERS);
  const [settlements, setSettlements] = useState<CashSettlement[]>(INITIAL_SETTLEMENTS);

  const defaultCartPkg: CartPackageItem = {
    cartItemId: "ci-default-1",
    packageId: INITIAL_MENU_PACKAGES[2].id,
    name: INITIAL_MENU_PACKAGES[2].name,
    tier: INITIAL_MENU_PACKAGES[2].tier,
    dietary: INITIAL_MENU_PACKAGES[2].dietary,
    pricePerPlate: INITIAL_MENU_PACKAGES[2].pricePerPlate,
    plates: 250,
    items: INITIAL_MENU_PACKAGES[2].items,
  };

  const [cartPackages, setCartPackages] = useState<CartPackageItem[]>([defaultCartPkg]);
  const initialLog = computeRecommendedLogistics(250);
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

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.orders) setOrders(parsed.orders);
        if (parsed.menus) setMenus(parsed.menus);
        if (parsed.vessels) setVessels(parsed.vessels);
        if (parsed.purchases) setPurchases(parsed.purchases);
        if (parsed.transfers) setTransfers(parsed.transfers);
        if (parsed.settlements) setSettlements(parsed.settlements);
        if (parsed.cartPackages) setCartPackages(parsed.cartPackages);
        if (parsed.logistics) setLogistics(parsed.logistics);
      }
    } catch {
      // Ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          orders,
          menus,
          vessels,
          purchases,
          transfers,
          settlements,
          cartPackages,
          logistics,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, orders, menus, vessels, purchases, transfers, settlements, cartPackages, logistics]);

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
    const allowed = ROLE_CONFIGS[role].allowedSections;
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
    const vesselRentalCost = logistics.selectedVessels.reduce(
      (sum, v) => sum + v.quantity * v.rentalRate,
      0
    );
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
  }, [cartPackages, logistics, vehicles]);

  const autoScaleLogistics = (platesOverride?: number) => {
    const plates = platesOverride ?? (totalCartPlates || 150);
    const rec = computeRecommendedLogistics(plates);
    setLogistics((prev) => ({
      ...prev,
      crew: rec.crew,
      selectedVehicleIds: rec.vehicleIds,
      selectedVessels: rec.vessels,
    }));
  };

  const addPackageToCart = (pkg: MenuPackage, plates?: number, customNotes?: string) => {
    const qty = plates ?? pkg.minPlates;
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
      setLogistics((l) => ({
        ...l,
        crew: rec.crew,
        selectedVehicleIds: rec.vehicleIds,
        selectedVessels: rec.vessels,
      }));
      return next;
    });
    setIsCartOpen(true);
  };

  const updateCartItemPlates = (cartItemId: string, plates: number) => {
    const safe = Math.max(25, plates);
    setCartPackages((prev) => {
      const next = prev.map((i) => (i.cartItemId === cartItemId ? { ...i, plates: safe } : i));
      const nextTotal = next.reduce((s, x) => s + x.plates, 0);
      const rec = computeRecommendedLogistics(nextTotal);
      setLogistics((l) => ({
        ...l,
        crew: rec.crew,
        selectedVehicleIds: rec.vehicleIds,
        selectedVessels: rec.vessels,
      }));
      return next;
    });
  };

  const removeCartItem = (cartItemId: string) => {
    setCartPackages((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  };

  const updateCrewCount = (roleId: string, count: number) => {
    setLogistics((prev) => ({
      ...prev,
      crew: prev.crew.map((c) => (c.roleId === roleId ? { ...c, count: Math.max(0, count) } : c)),
    }));
  };

  const toggleVehicle = (vehicleId: string) => {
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
    setLogistics((prev) => ({ ...prev, estimatedDistanceKm: Math.max(1, km) }));
  };

  const updateVesselQty = (vesselId: string, qty: number) => {
    const inv = vessels.find((v) => v.id === vesselId);
    const maxAvail = inv ? inv.totalStock - inv.inUseAtEvents - inv.damagedOrRepair : 9999;
    const clamped = Math.max(0, Math.min(qty, maxAvail));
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
      if (!inv) return prev;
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

  const addCustomMenuPackage = (pkg: MenuPackage) => {
    setMenus((prev) => [pkg, ...prev]);
  };

  const adjustVesselStock = (vesselId: string, delta: number) => {
    setVessels((prev) =>
      prev.map((v) =>
        v.id === vesselId ? { ...v, totalStock: Math.max(0, v.totalStock + delta) } : v
      )
    );
  };

  const approvePurchaseOrder = (poId: string) => {
    setPurchases((prev) =>
      prev.map((po) => (po.id === poId ? { ...po, status: "Received" } : po))
    );
  };

  const updateTransferStatus = (transferId: string, status: StockTransfer["status"]) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === transferId ? { ...t, status } : t))
    );
  };

  const updateOrderStatus = (orderId: string, status: CateringOrder["status"]) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const placeOrder = (input: CheckoutInput): CateringOrder => {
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

    const newOrder: CateringOrder = {
      id: `ord-${Date.now()}`,
      orderNumber,
      createdAt: new Date().toISOString(),
      eventDate: input.eventDate,
      mealSlot: input.mealSlot,
      eventType: input.eventType,
      clientName: input.clientName,
      clientPhone: input.clientPhone,
      venueName: input.venueName,
      venueAddress: input.venueAddress,
      kitchenBranch: input.kitchenBranch,
      totalPlates: totalCartPlates,
      packages: [...cartPackages],
      crew: [...logistics.crew],
      totalPeopleInvolved,
      vehicleIds: [...logistics.selectedVehicleIds],
      distanceKm: logistics.estimatedDistanceKm,
      vessels: logistics.selectedVessels.filter((v) => v.quantity > 0),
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
        clientName: input.clientName,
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

    // Create stock transfer & reserve vessels
    const firstVehicle = vehicles.find((v) => v.id === logistics.selectedVehicleIds[0]);
    const totalVesselUnits = logistics.selectedVessels.reduce((s, v) => s + v.quantity, 0);
    const newTransfer: StockTransfer = {
      id: `tr-${Date.now()}`,
      transferCode: `TRF-2026-${311 + transfers.length}`,
      fromLocation: input.kitchenBranch,
      toVenueOrHub: input.venueName,
      orderNumber,
      itemsCount: totalVesselUnits,
      vesselsSummary: logistics.selectedVessels
        .filter((v) => v.quantity > 0)
        .slice(0, 3)
        .map((v) => `${v.quantity} ${v.name.split(" ")[0]}`)
        .join(", "),
      vehicleNumber: firstVehicle ? firstVehicle.vehicleNumber : "AP 39 GC 1104",
      dispatchedBy: ROLE_CONFIGS[activeRole].personName,
      dispatchTime: `${input.eventDate} (${input.mealSlot})`,
      returnExpectedTime: "Post-Event +4 hrs",
      status: "Dispatched",
    };
    setTransfers((prev) => [newTransfer, ...prev]);

    setVessels((prev) =>
      prev.map((inv) => {
        const booked = logistics.selectedVessels.find((v) => v.vesselId === inv.id);
        if (!booked) return inv;
        return { ...inv, inUseAtEvents: inv.inUseAtEvents + booked.quantity };
      })
    );

    setVehicles((prev) =>
      prev.map((veh) =>
        logistics.selectedVehicleIds.includes(veh.id) ? { ...veh, status: "En Route" } : veh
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
    setVessels(INITIAL_VESSELS_INVENTORY);
    setVehicles(INITIAL_VEHICLES);
    setOrders(INITIAL_ORDERS);
    setPurchases(INITIAL_PURCHASES);
    setTransfers(INITIAL_TRANSFERS);
    setSettlements(INITIAL_SETTLEMENTS);
    setCartPackages([defaultCartPkg]);
    const rec = computeRecommendedLogistics(250);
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
        vessels,
        adjustVesselStock,
        vehicles,
        staff,
        kitchens,
        counters,
        orders,
        purchases,
        approvePurchaseOrder,
        suppliers,
        transfers,
        updateTransferStatus,
        settlements,
        updateOrderStatus,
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
