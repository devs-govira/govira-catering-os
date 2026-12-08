# GOVIRA CATERINGOS — Intelligent Catering Operations

Enterprise Catering Management System, Amazon-style Event Ordering & Checkout, Vessel & Kitchen Inventory, Transport Fleet Dispatch, Crew Rostering, and Role-Based Revenue Intelligence — built for **Govira Catering** (powered by **Govira Technologies** | `govira.tech`).

## Key Capabilities

1. **Role-Based Access Control (RBAC) — Live Switcher**
   - **Super Admin (Owner — A-to-Z Access)**: Full gross revenue (₹), net profit margins, cash & UPI settlements, procurement costs, Owner Intelligence AI insights, RBAC settings, and all operational views.
   - **Sub-Admin 1 (Kitchen, Menu & Stock Manager)**: Menu Packages, Kitchens & Venues, Service Counters, Vessels & Inventory, Procurement Purchases, Suppliers, and Stock Transfers. Company revenue & profit financials are hidden.
   - **Sub-Admin 2 (Event Logistics, Crew & Dispatch Manager)**: Event Order Configurator, Service Counters, Vessel Allocation, Stock Transfers, Transport Fleet & Shifts, and Staff & Crew management. Revenue, margins, and vendor pricing are hidden.

2. **Amazon-Style Catering Configurator & Checkout (`Order Builder & Cart [LIVE]`)**
   - **Menu Tiers**: Basic, Starter, Premium, and interactive **Custom Menu Builder** (à la carte dish picker with dynamic per-plate pricing).
   - **No. of Plates**: Quick presets (`100`, `250`, `500`, `1000`, `1500`) + stepper; auto-scales crew, transport, and vessels.
   - **People Involved**: Assign Head Chefs, Sous Chefs, Buffet Servers, Live Counter Staff, Cleaners, and Event Captains.
   - **Transport**: Insulated food vans, refrigerated dessert/beverage trucks, and staff/vessel tempos with distance & delivery slot calculation.
   - **Vessels**: Real-time inventory-backed Copper Biryani Handis, Chafing Dishes, Dinner Plates, Cutlery, and Hot Cases.
   - **Cart → Checkout → Payment**: Itemized cart drawer with 3-step checkout (Event & Venue Details → Logistics Confirmation → Payment [Full / 40% Advance / Corporate Credit via UPI, Card, NetBanking, Cash]) and printable Event Dispatch Receipt.

3. **Full Operational Suite**
   - Operations: `Overview`, `Order Builder & Cart [LIVE]`, `Kitchens & Venues`, `Service Counters`
   - Catalogue & Stock: `Menu Packages`, `Vessels & Inventory`, `Purchases`, `Suppliers`, `Stock Transfers`
   - Billing & Accountability: `Orders & Sales`, `Cash & Settlements`, `Transport & Shifts`, `Staff & Crew`
   - Insights & Admin: `Reports & Analytics`, `Owner Intelligence`, `Settings & RBAC`

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Push to GitHub & Deploy to Vercel

```bash
git init
git add .
git commit -m "feat: Govira CateringOS enterprise catering platform"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/govira-catering-os.git
git push -u origin main
```

Then import the repository in your Vercel dashboard (`https://vercel.com/nands-projects-22ed787c`) — Vercel auto-detects Next.js and deploys with zero environment variables required.
