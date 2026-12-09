import type { CartLogisticsConfig, CateringOrder } from "../types/catering";

/**
 * Validates Indian mobile numbers with optional +91 / 91 / 0 prefix and spaces/hyphens.
 */
export function validateIndianPhone(phone: string): boolean {
  const digitsOnly = phone.replace(/[\s\-()]/g, "");
  return /^(?:\+?91|0)?[6-9]\d{9}$/.test(digitsOnly);
}

/**
 * Returns today's local calendar date formatted as YYYY-MM-DD.
 */
export function getTodayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a YYYY-MM-DD date string is strictly before today.
 */
export function isPastDate(dateStr: string, todayStr: string = getTodayLocalISO()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return true;
  return dateStr < todayStr;
}

/**
 * Recalculates order financials consistently when totalPlates or discountAmount changes.
 */
export function recalculateOrderFinancials(
  order: CateringOrder,
  newTotalPlates: number,
  newDiscountAmount: number = order.discountAmount
): Pick<
  CateringOrder,
  "totalPlates" | "menuSubtotal" | "discountAmount" | "gstAmount" | "grandTotal" | "estimatedProfit"
> {
  const safePlates = Math.max(1, Math.round(newTotalPlates));
  const safeDiscount = Math.max(0, Math.round(newDiscountAmount));

  const avgRatePerPlate =
    order.totalPlates > 0
      ? order.menuSubtotal / order.totalPlates
      : order.packages.length > 0
        ? order.packages[0].pricePerPlate
        : 0;

  const menuSubtotal = Math.round(avgRatePerPlate * safePlates);
  const taxable = Math.max(
    0,
    menuSubtotal + order.crewCost + order.transportCost + order.vesselRentalCost - safeDiscount
  );
  const gstAmount = Math.round(taxable * 0.05);
  const grandTotal = taxable + gstAmount;

  const profitRatio =
    order.grandTotal > 0 ? order.estimatedProfit / order.grandTotal : 0.38;
  const estimatedProfit = Math.round(grandTotal * profitRatio);

  return {
    totalPlates: safePlates,
    menuSubtotal,
    discountAmount: safeDiscount,
    gstAmount,
    grandTotal,
    estimatedProfit,
  };
}

export function removeVehicleFromLogistics(
  logistics: CartLogisticsConfig,
  vehicleId: string
): CartLogisticsConfig {
  return {
    ...logistics,
    selectedVehicleIds: logistics.selectedVehicleIds.filter((id) => id !== vehicleId),
  };
}

export function removeVesselFromLogistics(
  logistics: CartLogisticsConfig,
  vesselId: string
): CartLogisticsConfig {
  return {
    ...logistics,
    selectedVessels: logistics.selectedVessels.filter((v) => v.vesselId !== vesselId),
  };
}
