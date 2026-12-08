"use client";

import React, { useState } from "react";
import {
  CashView,
  OwnerIntelligenceView,
  ReportsView,
  SalesView,
  SettingsView,
  StaffView,
  TransportView,
} from "@/components/BillingAdminModules";
import { CartDrawer } from "@/components/CartDrawer";
import {
  InventoryView,
  MenusView,
  PurchasesView,
  SuppliersView,
  TransfersView,
} from "@/components/CatalogueModules";
import { CheckoutModal } from "@/components/CheckoutModal";
import { CountersView, KitchensView } from "@/components/OperationsModules";
import { OrderBuilderView } from "@/components/OrderBuilderView";
import { OverviewView } from "@/components/OverviewView";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { CateringProvider, useCatering } from "@/context/CateringContext";

function ActiveWorkspace() {
  const { activeSection } = useCatering();
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderSection = () => {
    switch (activeSection) {
      case "overview":
        return <OverviewView />;
      case "order-builder":
        return <OrderBuilderView />;
      case "kitchens":
        return <KitchensView />;
      case "counters":
        return <CountersView />;
      case "menus":
        return <MenusView />;
      case "inventory":
        return <InventoryView />;
      case "purchases":
        return <PurchasesView />;
      case "suppliers":
        return <SuppliersView />;
      case "transfers":
        return <TransfersView />;
      case "sales":
        return <SalesView />;
      case "cash":
        return <CashView />;
      case "transport":
        return <TransportView />;
      case "staff":
        return <StaffView />;
      case "reports":
        return <ReportsView />;
      case "intelligence":
        return <OwnerIntelligenceView />;
      case "settings":
        return <SettingsView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#070B14] text-slate-100">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 lg:p-6">{renderSection()}</main>
      </div>

      <CartDrawer />
      <CheckoutModal />
    </div>
  );
}

export function CateringShell() {
  return (
    <CateringProvider>
      <ActiveWorkspace />
    </CateringProvider>
  );
}
