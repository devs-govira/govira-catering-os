import test from "node:test";
import assert from "node:assert/strict";
import {
  getTodayLocalISO,
  isPastDate,
  recalculateOrderFinancials,
  removeVehicleFromLogistics,
  removeVesselFromLogistics,
  validateIndianPhone,
} from "../src/lib/cateringMath";
import { formatINR, isValidUserRole, ROLE_CONFIGS } from "../src/lib/rbac";
import { computeRecommendedLogistics, INITIAL_ORDERS } from "../src/data/cateringData";

test("RBAC enforces strict Super Admin vs Sub-Admin 1 & Sub-Admin 2 pricing and route permissions", () => {
  assert.equal(ROLE_CONFIGS.super_admin.canViewRevenue, true);
  assert.equal(ROLE_CONFIGS.super_admin.canEditPricing, true);
  assert.equal(ROLE_CONFIGS.super_admin.canViewFinancialTotals, true);
  assert.ok(ROLE_CONFIGS.super_admin.allowedSections.includes("sales"));
  assert.ok(ROLE_CONFIGS.super_admin.allowedSections.includes("cash"));
  assert.ok(ROLE_CONFIGS.super_admin.allowedSections.includes("intelligence"));
  assert.ok(ROLE_CONFIGS.super_admin.allowedSections.includes("settings"));

  assert.equal(ROLE_CONFIGS.sub_admin_1.canViewRevenue, false);
  assert.equal(ROLE_CONFIGS.sub_admin_1.canEditPricing, false);
  assert.equal(ROLE_CONFIGS.sub_admin_1.canViewFinancialTotals, false);
  assert.equal(ROLE_CONFIGS.sub_admin_1.allowedSections.includes("sales"), false);
  assert.equal(ROLE_CONFIGS.sub_admin_1.allowedSections.includes("cash"), false);

  assert.equal(ROLE_CONFIGS.sub_admin_2.canViewRevenue, false);
  assert.equal(ROLE_CONFIGS.sub_admin_2.canEditPricing, false);
  assert.equal(ROLE_CONFIGS.sub_admin_2.canViewFinancialTotals, false);
  assert.equal(ROLE_CONFIGS.sub_admin_2.allowedSections.includes("purchases"), false);
  assert.ok(ROLE_CONFIGS.sub_admin_2.allowedSections.includes("transport"));
  assert.ok(ROLE_CONFIGS.sub_admin_2.allowedSections.includes("staff"));
});

test("isValidUserRole validates persisted demo role safely", () => {
  assert.equal(isValidUserRole("super_admin"), true);
  assert.equal(isValidUserRole("sub_admin_1"), true);
  assert.equal(isValidUserRole("sub_admin_2"), true);
  assert.equal(isValidUserRole("unknown_role"), false);
  assert.equal(isValidUserRole(null), false);
});

test("Indian phone and event date validation reject invalid inputs", () => {
  assert.equal(validateIndianPhone("+91 98481 77550"), true);
  assert.equal(validateIndianPhone("9848177550"), true);
  assert.equal(validateIndianPhone("09848177550"), true);
  assert.equal(validateIndianPhone("12345"), false);
  assert.equal(validateIndianPhone("5555555555"), false);

  const today = getTodayLocalISO();
  assert.equal(isPastDate(today, today), false);
  assert.equal(isPastDate("2020-01-01", today), true);
  assert.equal(isPastDate("2099-12-31", today), false);
});

test("recalculateOrderFinancials updates subtotal, GST, grandTotal, and profit when plates change", () => {
  const baseOrder = INITIAL_ORDERS[0];
  const updated = recalculateOrderFinancials(baseOrder, 400, 0);

  assert.equal(updated.totalPlates, 400);
  assert.equal(updated.menuSubtotal, 399600);
  const expectedTaxable =
    399600 + baseOrder.crewCost + baseOrder.transportCost + baseOrder.vesselRentalCost;
  const expectedGst = Math.round(expectedTaxable * 0.05);
  assert.equal(updated.gstAmount, expectedGst);
  assert.equal(updated.grandTotal, expectedTaxable + expectedGst);
  assert.ok(updated.estimatedProfit > 0);
});

test("removeVehicleFromLogistics and removeVesselFromLogistics clear deleted references", () => {
  const rec = computeRecommendedLogistics(500);
  const logistics = {
    crew: rec.crew,
    selectedVehicleIds: ["veh-1", "veh-4"],
    estimatedDistanceKm: 15,
    selectedVessels: rec.vessels,
  };

  const afterVeh = removeVehicleFromLogistics(logistics, "veh-1");
  assert.deepEqual(afterVeh.selectedVehicleIds, ["veh-4"]);

  const afterVessel = removeVesselFromLogistics(afterVeh, "v-1");
  assert.equal(afterVessel.selectedVessels.some((v) => v.vesselId === "v-1"), false);
});

test("formatINR formats Indian currency cleanly", () => {
  assert.ok(formatINR(125000).includes("1,25,000"));
});
