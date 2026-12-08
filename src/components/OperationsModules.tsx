"use client";

import React from "react";
import { Building2, CheckCircle2, Flame, ShieldCheck, Sparkles, Users } from "lucide-react";
import { useCatering } from "@/context/CateringContext";
import { formatINR, ROLE_CONFIGS } from "@/lib/rbac";

export function KitchensView() {
  const { activeRole, kitchens } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Govira Central Kitchens & Banquet Hubs</h2>
          <p className="text-xs text-slate-400">
            Production capacities, FSSAI hygiene compliance, and live event load
          </p>
        </div>
        <span className="rounded-xl border border-teal-500/30 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-300">
          Total Daily Capacity: {kitchens.reduce((s, k) => s + k.dailyPlateCapacity, 0).toLocaleString("en-IN")} Plates
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {kitchens.map((k) => (
          <div
            key={k.id}
            className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5 space-y-4 hover:border-teal-500/40 transition"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
                <Building2 className="h-5 w-5" />
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  k.status === "Peak Load"
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-emerald-500/20 text-emerald-300"
                }`}
              >
                {k.status}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">{k.name}</h3>
              <p className="text-xs text-slate-400">
                {k.type} • {k.city}
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-[#080D18] p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Head Chef</span>
                <span className="font-semibold text-white">{k.headChef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Daily Capacity</span>
                <span className="font-semibold text-teal-300">
                  {k.dailyPlateCapacity.toLocaleString("en-IN")} Plates
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Active Events Today</span>
                <span className="font-semibold text-white">{k.activeOrdersToday}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hygiene Score</span>
                <span className="flex items-center gap-1 font-semibold text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> {k.hygieneScore}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">FSSAI License</span>
                <span className="font-mono text-[11px] text-slate-300">{k.fssaiLicense}</span>
              </div>
              {roleConfig.canViewRevenue && (
                <div className="flex justify-between border-t border-slate-800 pt-2">
                  <span className="text-slate-400">Monthly Revenue</span>
                  <span className="font-bold text-teal-300">{formatINR(k.monthlyRevenue)}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CountersView() {
  const { activeRole, counters } = useCatering();
  const roleConfig = ROLE_CONFIGS[activeRole];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-white">Live Service & Specialty Counters</h2>
        <p className="text-xs text-slate-400">
          Mobile live food stations deployed across banquet halls & outdoor lawns
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {counters.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-slate-800 bg-[#0D1526] p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                {c.stationType}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  c.status === "Active at Event"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : c.status === "Standby"
                      ? "bg-sky-500/20 text-sky-300"
                      : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {c.status}
              </span>
            </div>

            <h3 className="text-sm font-bold text-white">{c.name}</h3>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-[#080D18] p-3 text-xs">
              <div className="flex justify-between">
                <span className="flex items-center gap-1 text-slate-400">
                  <Users className="h-3.5 w-3.5" /> Crew Needed
                </span>
                <span className="font-semibold text-white">{c.staffRequired} Chefs</span>
              </div>
              <div className="text-slate-300">
                <span className="text-slate-400">Vessels Setup: </span>
                {c.vesselsNeeded}
              </div>
              <div className="flex items-center gap-1.5 text-teal-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{c.assignedEvent}</span>
              </div>
              {roleConfig.canViewRevenue && (
                <div className="flex justify-between border-t border-slate-800 pt-2">
                  <span className="text-slate-400">Counter Setup Fee</span>
                  <span className="flex items-center gap-1 font-bold text-amber-300">
                    <Sparkles className="h-3 w-3" /> {formatINR(c.setupFee)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
