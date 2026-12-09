import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Govira CateringOS — Intelligent Catering Operations",
  description:
    "Enterprise Catering Management, Amazon-Style Event Menu & Logistics Ordering, Vessel Tracking, Fleet Dispatch, and Role-Based Revenue Intelligence by Govira Technologies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-teal-500/20 selection:text-teal-900">
        {children}
      </body>
    </html>
  );
}
