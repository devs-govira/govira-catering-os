import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GOVIRA CATERINGOS — Intelligent Catering Operations & Ordering",
  description:
    "Enterprise Catering Management, Amazon-Style Event Menu & Logistics Ordering, Vessel Tracking, Fleet Dispatch, and Role-Based Revenue Intelligence by Govira Technologies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#070B14] font-sans text-slate-100 antialiased selection:bg-teal-500/30 selection:text-teal-200">
        {children}
      </body>
    </html>
  );
}
