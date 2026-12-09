export type UserRole = "super_admin" | "sub_admin_1" | "sub_admin_2";

export type NavSectionId =
  | "overview"
  | "order-builder"
  | "kitchens"
  | "counters"
  | "menus"
  | "inventory"
  | "purchases"
  | "suppliers"
  | "transfers"
  | "sales"
  | "cash"
  | "transport"
  | "staff"
  | "reports"
  | "intelligence"
  | "settings";

export type MenuTier = "Basic" | "Starter" | "Premium" | "Custom";

export type DietaryType = "Veg" | "Non-Veg" | "Veg & Non-Veg" | "Jain Friendly";

export interface DishItem {
  id: string;
  name: string;
  category:
    | "Starter"
    | "Main Course"
    | "Biryani & Rice"
    | "Breads"
    | "Dessert"
    | "Live Counter"
    | "Beverage";
  pricePerPlate: number;
  isVeg: boolean;
  prepMinutes: number;
}

export interface MenuPackage {
  id: string;
  name: string;
  tier: MenuTier;
  tagline: string;
  dietary: DietaryType;
  pricePerPlate: number;
  minPlates: number;
  rating: number;
  ordersCount: number;
  popular?: boolean;
  items: string[];
  prepLeadHours: number;
  marginPercent: number; // Visible only to Super Admin
}

export interface VesselInventoryItem {
  id: string;
  name: string;
  category:
    | "Cooking Vessel"
    | "Serving Chafing"
    | "Plates & Cutlery"
    | "Raw Ingredient"
    | "Beverage Dispenser";
  unit: string;
  totalStock: number;
  inUseAtEvents: number;
  damagedOrRepair: number;
  reorderPoint: number;
  unitCost: number; // Purchase cost (restricted for Sub-Admins)
  rentalRatePerEvent: number;
  kitchenLocation: string;
}

export interface StaffRoleAssignment {
  roleId: string;
  roleName: string;
  count: number;
  ratePerEvent: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role:
    | "Head Chef"
    | "Sous Chef"
    | "Buffet Server"
    | "Live Counter Chef"
    | "Event Captain"
    | "Cleaner & Utility"
    | "Fleet Driver";
  kitchenBranch: string;
  phone: string;
  status: "Available" | "On Event Duty" | "Off Shift";
  shiftSlot: string;
  eventsCompleted: number;
  rating: number;
  perEventPay: number;
}

export interface TransportVehicle {
  id: string;
  name: string;
  vehicleNumber: string;
  type:
    | "Insulated Food Van"
    | "Refrigerated Truck"
    | "Vessel & Staff Tempo"
    | "VIP Executive Van";
  plateCapacity: number;
  baseFee: number;
  perKmRate: number;
  driverName: string;
  driverPhone: string;
  status: "Ready at Hub" | "En Route" | "At Venue" | "Maintenance";
  fuelLevelPercent: number;
}

export interface CartPackageItem {
  cartItemId: string;
  packageId: string;
  name: string;
  tier: MenuTier;
  dietary: DietaryType;
  pricePerPlate: number;
  plates: number;
  items: string[];
  customNotes?: string;
}

export interface CartLogisticsConfig {
  crew: StaffRoleAssignment[];
  selectedVehicleIds: string[];
  estimatedDistanceKm: number;
  selectedVessels: { vesselId: string; name: string; quantity: number; rentalRate: number }[];
}

export interface CateringOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  eventDate: string;
  mealSlot: "Breakfast" | "Lunch" | "High Tea" | "Dinner";
  eventType:
    | "Wedding & Reception"
    | "Corporate Gala"
    | "Birthday & Private"
    | "Housewarming"
    | "Festival Feast";
  clientName: string;
  clientPhone: string;
  venueName: string;
  venueAddress: string;
  kitchenBranch: string;
  totalPlates: number;
  packages: CartPackageItem[];
  crew: StaffRoleAssignment[];
  totalPeopleInvolved: number;
  vehicleIds: string[];
  distanceKm: number;
  vessels: { vesselId: string; name: string; quantity: number; rentalRate: number }[];
  menuSubtotal: number;
  crewCost: number;
  transportCost: number;
  vesselRentalCost: number;
  discountAmount: number;
  gstAmount: number;
  grandTotal: number;
  estimatedProfit: number; // Super Admin only
  amountPaid: number;
  paymentPlan: "Full Payment" | "40% Booking Advance" | "Corporate Net-15";
  paymentMethod: "UPI / QR" | "Corporate Card" | "NetBanking" | "Cash";
  status: "Confirmed" | "Prepping in Kitchen" | "Dispatched" | "Live Serving" | "Completed";
}

export interface KitchenBranch {
  id: string;
  name: string;
  city: string;
  type: "Central Mega Kitchen" | "Satellite Kitchen" | "Partner Banquet Hub";
  dailyPlateCapacity: number;
  activeOrdersToday: number;
  headChef: string;
  fssaiLicense: string;
  hygieneScore: number;
  monthlyRevenue: number;
  status: "Operational" | "Peak Load";
}

export interface ServiceCounter {
  id: string;
  name: string;
  stationType:
    | "Live Chaat"
    | "Tandoor & Kebabs"
    | "Royal Biryani Handi"
    | "South Indian Tiffin"
    | "Mocktail & Beverage"
    | "Artisan Desserts";
  staffRequired: number;
  setupFee: number;
  vesselsNeeded: string;
  assignedEvent: string;
  status: "Active at Event" | "Standby" | "Cleaning";
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierName: string;
  category:
    | "Groceries & Spices"
    | "Fresh Produce & Meat"
    | "Dairy & Sweets"
    | "Vessels & Crockery"
    | "Packaging & Disposables";
  itemsSummary: string;
  date: string;
  amount: number;
  status: "Received" | "In Transit" | "Pending Approval";
}

export interface Supplier {
  id: string;
  name: string;
  specialty: string;
  city: string;
  contactPerson: string;
  phone: string;
  rating: number;
  leadTimeHours: number;
  monthlySpend: number;
  status: "Verified Partner" | "On Probation";
}

export interface StockTransfer {
  id: string;
  transferCode: string;
  fromLocation: string;
  toVenueOrHub: string;
  orderNumber: string;
  itemsCount: number;
  vesselsSummary: string;
  vehicleNumber: string;
  dispatchedBy: string;
  dispatchTime: string;
  returnExpectedTime: string;
  status: "Dispatched" | "Delivered at Venue" | "Return Pending" | "Reconciled";
}

export interface CashSettlement {
  id: string;
  orderNumber: string;
  clientName: string;
  date: string;
  type: "40% Advance" | "Balance Settlement" | "Full Payment" | "Corporate Invoice";
  method: "UPI / QR" | "Cash" | "NEFT / NetBanking" | "Card";
  amount: number;
  receivedBy: string;
  status: "Settled" | "Pending Verification";
}
