"use client";

import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { PortalService, PortalStaffMember } from "@/types/portal";

interface ServicesCatalogTabProps {
  services: PortalService[];
  staffList: PortalStaffMember[];
  currencySymbol: string;
  onOpenNewService: () => void;
  onOpenEditService: (svc: PortalService, currentStaffIds: string[]) => void;
  onToggleServiceStaff: (svc: PortalService, st: PortalStaffMember) => void;
  onToggleServiceActive?: (svc: PortalService) => void;
}

export function ServicesCatalogTab({
  services,
  staffList,
  currencySymbol,
  onOpenNewService,
  onOpenEditService,
  onToggleServiceStaff,
  onToggleServiceActive,
}: ServicesCatalogTabProps) {
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-sm font-bold text-zinc-700 uppercase tracking-wider">
          Catálogo de Servicios ({services.length})
        </h2>
        <Button
          type="button"
          variant="primary"
          size="pill"
          onClick={onOpenNewService}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nuevo Servicio</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {services.map((svc) => {
          const assignedStaff = staffList.filter(
            (st) =>
              svc.staff?.some((s) => s.staffId === st.id) ||
              st.services?.some((s) => s.serviceId === svc.id)
          );

          const isArchived = svc.isActive === false;
          const bufferMin = svc.bufferAfterMin ?? 0;

          return (
            <div
              key={svc.id}
              className={`p-4 rounded-3xl border flex flex-col justify-between text-xs shadow-sm transition-all gap-3 ${
                isArchived
                  ? "border-zinc-200 bg-zinc-50/90 opacity-80"
                  : "border-zinc-200 bg-white hover:border-zinc-300"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-zinc-900 flex items-center gap-1.5 flex-wrap leading-snug">
                      <span>{svc.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isArchived
                            ? "bg-zinc-200 text-zinc-700"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {isArchived ? "Archivado" : "Activo"}
                      </span>
                    </div>
                  </div>
                  <span className="font-extrabold text-sm text-zinc-900 tabular-nums whitespace-nowrap shrink-0">
                    {currencySymbol}
                    {svc.price.toFixed(2)}
                  </span>
                </div>

                {svc.description && (
                  <p className="text-zinc-600 text-[11px] line-clamp-2 leading-relaxed">
                    {svc.description}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                  <span className="text-zinc-500 text-[11px] font-medium tabular-nums">
                    ⏱️ {svc.durationMin} min
                    {bufferMin > 0 ? ` + ${bufferMin} min buffer` : ""}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenEditService(
                          svc,
                          assignedStaff.map((s) => s.id)
                        )
                      }
                      className="px-3 py-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[11px] font-bold transition-all border border-zinc-200/80"
                    >
                      ✏️ Editar
                    </button>
                    {onToggleServiceActive && (
                      <button
                        type="button"
                        onClick={() => onToggleServiceActive(svc)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                          isArchived
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                            : "bg-zinc-200 hover:bg-zinc-300 text-zinc-800"
                        }`}
                      >
                        {isArchived ? "Reactivar" : "Archivar"}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-zinc-100 space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-zinc-500 font-bold uppercase tracking-wider">
                    ¿Quiénes lo realizan? ({assignedStaff.length}/{staffList.length})
                  </span>
                  {assignedStaff.length === 0 ? (
                    <span className="text-amber-800 font-bold bg-amber-100 border border-amber-300 px-2 py-0.2 rounded-full">
                      ⚠️ Sin asignar
                    </span>
                  ) : assignedStaff.length === staffList.length ? (
                    <span className="text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.2 rounded-full">
                      ✓ Todo el equipo
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {staffList.map((st) => {
                    const isAssigned = assignedStaff.some((a) => a.id === st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onToggleServiceStaff(svc, st)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all flex items-center gap-1 active:scale-95 ${
                          isAssigned
                            ? "bg-[#1F1F23] text-white shadow-2xs hover:bg-black"
                            : "bg-zinc-100 border border-dashed border-zinc-300 text-zinc-400 hover:text-zinc-700 hover:border-zinc-400"
                        }`}
                        title={
                          isAssigned
                            ? `Clic para quitar a ${st.displayName} de "${svc.name}"`
                            : `Clic para asignar a ${st.displayName} en "${svc.name}"`
                        }
                      >
                        <span>{isAssigned ? "✓" : "○"}</span>
                        <span>{st.displayName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
