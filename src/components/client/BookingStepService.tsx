"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import type { PortalService, PortalStaffMember } from "@/types/portal";

interface BookingStepServiceProps {
  services: PortalService[];
  staffList: PortalStaffMember[];
  currencySymbol?: string;
  onSelectService: (service: PortalService) => void;
}

export function BookingStepService({
  services,
  staffList,
  currencySymbol = "Bs",
  onSelectService,
}: BookingStepServiceProps) {
  return (
    <div className="flex-1 flex flex-col">
      <div className="mb-3 mt-1 md:mb-6 md:mt-2">
        <h2 className="text-base sm:text-lg md:text-2xl font-bold text-[#1F1F23]">
          ¿Qué servicio necesitas hoy?
        </h2>
        <p className="text-[11px] sm:text-xs md:text-sm text-zinc-600 mt-0.5">
          Elige un servicio para ver horarios disponibles
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5 md:gap-4">
        {services.map((svc) => {
          const doctorsForSvc = staffList.filter(
            (st) =>
              st.isActive !== false &&
              (svc.staff?.some((s) => s.staffId === st.id) ||
                st.services?.some((s) => s.serviceId === svc.id))
          );
          const activeTeamCount = staffList.filter(
            (s) => s.isActive !== false
          ).length;

          return (
            <button
              key={svc.id}
              type="button"
              onClick={() => onSelectService(svc)}
              className="w-full text-left bg-[#27272A] hover:bg-[#1F1F23] text-white rounded-2xl md:rounded-3xl p-3 pl-3.5 sm:p-5 flex items-center justify-between gap-2.5 sm:gap-3 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] group border border-transparent hover:border-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/40"
            >
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm md:text-base leading-snug text-white group-hover:text-emerald-300 transition-colors break-words">
                  {svc.name}
                </div>
                {svc.description && (
                  <p className="text-[11px] sm:text-xs text-zinc-300 mt-0.5 sm:mt-1 line-clamp-1 sm:line-clamp-2 leading-snug">
                    {svc.description}
                  </p>
                )}
                <div className="text-[11px] sm:text-xs text-zinc-300 mt-1 sm:mt-1.5 flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <span className="whitespace-nowrap tabular-nums">⏱️ {svc.durationMin} min</span>
                  {doctorsForSvc.length === 1 ? (
                    <span className="text-[10px] bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 px-2 py-0.5 rounded-full font-semibold truncate max-w-full">
                      Con {doctorsForSvc[0].displayName}
                    </span>
                  ) : doctorsForSvc.length > 1 &&
                    doctorsForSvc.length < activeTeamCount ? (
                    <>
                      <span className="sm:hidden text-[10px] bg-zinc-800 border border-zinc-600 text-zinc-200 px-2 py-0.5 rounded-full font-semibold">
                        {doctorsForSvc.length} especialistas
                      </span>
                      <span className="hidden sm:inline text-[10px] bg-zinc-800 border border-zinc-600 text-zinc-200 px-2 py-0.5 rounded-full font-semibold">
                        {doctorsForSvc.map((d) => d.displayName).join(" • ")}
                      </span>
                    </>
                  ) : doctorsForSvc.length > 1 ? (
                    <span className="text-[10px] bg-zinc-800/90 border border-zinc-700 text-zinc-300 px-2 py-0.5 rounded-full font-medium">
                      Todo el equipo ({doctorsForSvc.length})
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <span className="font-bold text-sm md:text-base text-white whitespace-nowrap tabular-nums">
                  {currencySymbol}
                  {Number.isInteger(svc.price) ? svc.price : svc.price.toFixed(2)}
                </span>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white text-[#1F1F23] flex items-center justify-center group-hover:bg-emerald-400 group-hover:text-black transition-all shrink-0">
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
