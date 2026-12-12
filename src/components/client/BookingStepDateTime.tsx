"use client";

import React, { useEffect, useId, useRef } from "react";
import { ArrowRight, Moon, Pencil, Sun, Sunset } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { formatLocalDateYYYYMMDD } from "@/lib/date-utils";
import {
  formatSpanishDateInTz,
  getDayOfWeekInTz,
  resolveBusinessTimeZone,
} from "@/lib/timezone";
import {
  AvailabilityUnavailableReason,
  PublicTimeOffNotice,
  describeTimeOffBlock,
  isTimeOffOnDate,
} from "@/lib/timeoff-utils";
import type {
  PortalBusinessSettings,
  PortalService,
  PortalStaffMember,
} from "@/types/portal";

const EMPTY_STATE_THEMES: Record<
  string,
  { box: string; title: string; divider: string; emoji?: string }
> = {
  VACATION: {
    box: "bg-amber-50/80 border-amber-200 text-amber-950",
    title: "text-amber-950",
    divider: "border-amber-200/80",
    emoji: "🏖️",
  },
  STAFF_PAUSED: {
    box: "bg-amber-50/80 border-amber-200 text-amber-950",
    title: "text-amber-950",
    divider: "border-amber-200/80",
    emoji: "🏖️",
  },
  FULL_DAY_OFF: {
    box: "bg-rose-50/60 border-rose-200 text-rose-950",
    title: "text-rose-950",
    divider: "border-rose-200/80",
    emoji: "⛔",
  },
  TIME_OFF_BLOCKED: {
    box: "bg-amber-50/60 border-amber-200 text-zinc-800",
    title: "text-zinc-900",
    divider: "border-amber-200/80",
    emoji: "⏳",
  },
  NO_WORKING_SHIFT: {
    box: "bg-zinc-100/90 border-zinc-300 text-zinc-800",
    title: "text-zinc-900",
    divider: "border-zinc-200",
    emoji: "🌙",
  },
};

const DEFAULT_EMPTY_THEME: {
  box: string;
  title: string;
  divider: string;
  emoji?: string;
} = {
  box: "bg-zinc-50 border-zinc-200 text-zinc-600",
  title: "text-zinc-800",
  divider: "border-zinc-200",
};

interface DateOptionItem {
  dateStr: string;
  dayShort: string;
  dayNumber: number;
  label: string;
  isToday: boolean;
}

interface BookingStepDateTimeProps {
  settings?: PortalBusinessSettings | null;
  referenceNowIso?: string;
  selectedService: PortalService | null;
  selectedStaffId: string;
  selectedStaffObj?: PortalStaffMember;
  staffList: PortalStaffMember[];
  eligibleStaff: PortalStaffMember[];
  dateOptions: DateOptionItem[];
  selectedDateStr: string;
  selectedTime: string;
  availableSlots: string[];
  slotsLoading: boolean;
  timeOffNotices: PublicTimeOffNotice[];
  unavailableReason: AvailabilityUnavailableReason | null;
  onSelectDate: (dateStr: string) => void;
  onSelectTime: (slot: string) => void;
  onBackToService?: () => void;
  onBackToStaff?: () => void;
  onContinue: () => void;
}

export function BookingStepDateTime({
  settings,
  referenceNowIso,
  selectedService,
  selectedStaffId,
  selectedStaffObj,
  staffList,
  eligibleStaff,
  dateOptions,
  selectedDateStr,
  selectedTime,
  availableSlots,
  slotsLoading,
  timeOffNotices,
  unavailableReason,
  onSelectDate,
  onSelectTime,
  onBackToService,
  onBackToStaff,
  onContinue,
}: BookingStepDateTimeProps) {
  const dateGroupId = useId();
  const slotsGroupId = useId();
  const dateBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const businessTz = resolveBusinessTimeZone(settings?.timezone);
  const referenceNow = referenceNowIso ? new Date(referenceNowIso) : new Date();
  const calendarTargetStaff =
    selectedStaffId !== "ANY"
      ? staffList.filter((s) => s.id === selectedStaffId)
      : eligibleStaff.filter((s) => s.isActive !== false);

  useEffect(() => {
    const el = dateBtnRefs.current[selectedDateStr];
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
    }
  }, [selectedDateStr]);

  const isDateSelectableNormally = (dateStr: string) => {
    const allBlocked =
      calendarTargetStaff.length > 0 &&
      calendarTargetStaff.every((st) =>
        (st.timeOffs || []).some(
          (to) =>
            (to.type === "VACATION" || to.type === "FULL_DAY_OFF") &&
            isTimeOffOnDate(to, dateStr)
        )
      );
    if (allBlocked) return false;
    const dow = getDayOfWeekInTz(dateStr, businessTz);
    return (
      calendarTargetStaff.length === 0 ||
      calendarTargetStaff.some((st) =>
        (st.workingShifts || []).some((ws) => ws.dayOfWeek === dow)
      )
    );
  };

  const selectedDateIdx = dateOptions.findIndex(
    (d) => d.dateStr === selectedDateStr
  );
  const canGoPrev = selectedDateIdx > 0;
  const canGoNext =
    selectedDateIdx >= 0 && selectedDateIdx < dateOptions.length - 1;
  const nextWorkingDate =
    dateOptions.find(
      (d, idx) => idx > Math.max(selectedDateIdx, -1) && isDateSelectableNormally(d.dateStr)
    ) ||
    dateOptions.find(
      (d) => d.dateStr !== selectedDateStr && isDateSelectableNormally(d.dateStr)
    );

  const selectedDateFormatted = formatSpanishDateInTz(
    `${selectedDateStr}T12:00:00Z`,
    businessTz,
    { weekday: "short", day: "numeric", month: "short" }
  );

  const isTodaySelected =
    selectedDateStr === formatLocalDateYYYYMMDD(referenceNow, businessTz);
  const theme =
    (unavailableReason?.code && EMPTY_STATE_THEMES[unavailableReason.code]) ||
    DEFAULT_EMPTY_THEME;
  const heading =
    unavailableReason?.title ||
    (isTodaySelected
      ? "No quedan horarios disponibles para hoy."
      : "Sin cupos disponibles en esta fecha.");
  const description =
    unavailableReason?.description ||
    (isTodaySelected
      ? "El horario de atención ha finalizado o los cupos de hoy están completos. Selecciona mañana u otra fecha en el calendario."
      : "No hay turnos libres para este día. Por favor elige otra fecha disponible en el calendario.");
  const blocks = unavailableReason?.blocks || [];

  const shouldGroupByPeriod = availableSlots.length > 10;
  const slotGroups = shouldGroupByPeriod
    ? [
        {
          id: "morning",
          label: "Mañana",
          Icon: Sun,
          iconClass: "text-amber-500",
          slots: availableSlots.filter((s) => Number(s.split(":")[0]) < 12),
        },
        {
          id: "afternoon",
          label: "Tarde",
          Icon: Sunset,
          iconClass: "text-orange-500",
          slots: availableSlots.filter((s) => {
            const h = Number(s.split(":")[0]);
            return h >= 12 && h < 18;
          }),
        },
        {
          id: "evening",
          label: "Noche",
          Icon: Moon,
          iconClass: "text-indigo-500",
          slots: availableSlots.filter((s) => Number(s.split(":")[0]) >= 18),
        },
      ].filter((g) => g.slots.length > 0)
    : [];

  const renderSlotButton = (slot: string) => {
    const isSelected = selectedTime === slot;
    return (
      <button
        key={slot}
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelectTime(slot)}
        className={`min-h-[44px] py-2.5 rounded-xl md:rounded-2xl text-xs font-bold tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 active:scale-95 ${
          isSelected
            ? "bg-brand-primary text-brand-primary-fg shadow-md ring-2 ring-zinc-900/15"
            : "bg-zinc-100 border border-zinc-200/80 text-zinc-900 hover:bg-zinc-200 hover:border-zinc-300"
        }`}
      >
        {slot}
      </button>
    );
  };

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div>
        <div className="mb-2.5 sm:mb-4 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5">
          {onBackToService ? (
            <button
              type="button"
              onClick={onBackToService}
              title="Cambiar servicio"
              className="bg-zinc-100 hover:bg-zinc-200/80 border border-zinc-200/80 text-zinc-800 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 transition-colors tabular-nums shrink-0 max-w-[60vw] sm:max-w-none"
            >
              <span className="truncate">
                {selectedService?.name} ({settings?.currencySymbol || "$"}
                {selectedService?.price})
              </span>
              <Pencil className="w-3 h-3 text-zinc-500 shrink-0" />
            </button>
          ) : (
            <span className="bg-zinc-100 text-zinc-800 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tabular-nums shrink-0">
              {selectedService?.name} ({settings?.currencySymbol || "$"}
              {selectedService?.price})
            </span>
          )}

          {onBackToStaff ? (
            <button
              type="button"
              onClick={onBackToStaff}
              title="Cambiar profesional"
              className="bg-zinc-100 hover:bg-zinc-200/80 border border-zinc-200/80 text-zinc-800 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 transition-colors shrink-0 max-w-[45vw] sm:max-w-none"
            >
              <span className="truncate">
                {selectedStaffId === "ANY"
                  ? `Cualquier ${settings?.staffLabel || "Profesional"}`
                  : selectedStaffObj?.displayName}
              </span>
              <Pencil className="w-3 h-3 text-zinc-500 shrink-0" />
            </button>
          ) : (
            <span className="bg-zinc-100 text-zinc-800 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold shrink-0">
              {selectedStaffId === "ANY"
                ? `Cualquier ${settings?.staffLabel || "Profesional"}`
                : selectedStaffObj?.displayName}
            </span>
          )}
        </div>

        <div className="md:grid md:grid-cols-12 md:gap-8 items-start">
          <div className="md:col-span-5">
            <div className="flex items-center justify-between mb-1.5 sm:mb-2">
              <span
                id={dateGroupId}
                className="text-xs font-bold text-zinc-700 uppercase tracking-wider"
              >
                Selecciona el día
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() => {
                    if (canGoPrev) onSelectDate(dateOptions[selectedDateIdx - 1].dateStr);
                  }}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-zinc-200 hover:bg-zinc-300 text-zinc-800 flex items-center justify-center text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-zinc-200"
                  title="Día anterior"
                  aria-label="Día anterior"
                >
                  ‹
                </button>
                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() => {
                    if (canGoNext) {
                      onSelectDate(dateOptions[selectedDateIdx + 1].dateStr);
                    }
                  }}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-zinc-200 hover:bg-zinc-300 text-zinc-800 flex items-center justify-center text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-zinc-200"
                  title="Día siguiente"
                  aria-label="Día siguiente"
                >
                  ›
                </button>
              </div>
            </div>

            <div
              role="group"
              aria-labelledby={dateGroupId}
              className="overflow-x-auto no-scrollbar pill-slider flex items-stretch md:grid md:grid-cols-4 gap-1.5 sm:gap-2 py-1 sm:py-2 px-0.5 -mx-0.5"
            >
              {dateOptions.map((item) => {
                const isSelected = selectedDateStr === item.dateStr;
                const matchingFullBlocks =
                  calendarTargetStaff.length > 0 &&
                  calendarTargetStaff.every((st) =>
                    (st.timeOffs || []).some(
                      (to) =>
                        (to.type === "VACATION" || to.type === "FULL_DAY_OFF") &&
                        isTimeOffOnDate(to, item.dateStr)
                    )
                  )
                    ? calendarTargetStaff.flatMap((st) =>
                        (st.timeOffs || []).filter(
                          (to) =>
                            (to.type === "VACATION" ||
                              to.type === "FULL_DAY_OFF") &&
                            isTimeOffOnDate(to, item.dateStr)
                        )
                      )
                    : [];
                const hasVacationBadge = matchingFullBlocks.some(
                  (to) => to.type === "VACATION"
                );
                const hasClosedBadge =
                  !hasVacationBadge && matchingFullBlocks.length > 0;
                const itemDayOfWeek = getDayOfWeekInTz(item.dateStr, businessTz);
                const hasWorkingShiftOnDay =
                  calendarTargetStaff.length === 0 ||
                  calendarTargetStaff.some((st) =>
                    (st.workingShifts || []).some(
                      (ws) => ws.dayOfWeek === itemDayOfWeek
                    )
                  );

                return (
                  <button
                    key={item.dateStr}
                    ref={(el) => {
                      dateBtnRefs.current[item.dateStr] = el;
                    }}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectDate(item.dateStr)}
                    className={`flex-shrink-0 min-w-[64px] sm:min-w-[82px] md:min-w-0 min-h-[58px] sm:min-h-[70px] py-1.5 sm:py-2 px-1.5 sm:px-2 rounded-2xl flex flex-col items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 ${
                      isSelected
                        ? "bg-brand-primary text-brand-primary-fg shadow-md ring-2 ring-[#1F1F23]/25 font-bold"
                        : "bg-zinc-100 border border-zinc-200/80 text-zinc-900 hover:bg-zinc-200 font-semibold"
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase opacity-85 leading-tight">
                      {item.dayShort}
                    </span>
                    <span className="text-sm font-extrabold mt-0.5 tabular-nums">
                      {item.dayNumber}
                    </span>
                    <span
                      className={`text-[9px] font-bold mt-0.5 leading-none whitespace-nowrap min-h-[10px] ${
                        !hasVacationBadge && !hasClosedBadge && hasWorkingShiftOnDay
                          ? "opacity-0 select-none"
                          : isSelected
                          ? hasVacationBadge
                            ? "text-amber-300"
                            : hasClosedBadge
                            ? "text-rose-300"
                            : "text-zinc-300"
                          : hasVacationBadge
                          ? "text-amber-800"
                          : hasClosedBadge
                          ? "text-rose-700"
                          : "text-zinc-500"
                      }`}
                    >
                      {hasVacationBadge
                        ? "🏖️ Vacac."
                        : hasClosedBadge
                        ? "⛔ Cerrado"
                        : !hasWorkingShiftOnDay
                        ? "🌙 Libre"
                        : "·"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-7 mt-3 md:mt-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span
                id={slotsGroupId}
                className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-1.5 flex-wrap"
              >
                <span>Horarios disponibles</span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 whitespace-nowrap">
                  En vivo
                </span>
              </span>
              <span className="text-xs text-zinc-600 font-bold bg-zinc-100 border border-zinc-200 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full whitespace-nowrap shrink-0 tabular-nums">
                {availableSlots.length}{" "}
                {availableSlots.length === 1 ? "libre" : "libres"}
              </span>
            </div>

            {slotsLoading ? (
              <div aria-busy="true" className="space-y-2">
                <span className="sr-only">Buscando horarios libres...</span>
                <div className="grid grid-cols-4 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
                  {Array.from({ length: 12 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-11 rounded-xl md:rounded-2xl bg-zinc-200/70 animate-pulse"
                    />
                  ))}
                </div>
              </div>
            ) : availableSlots.length === 0 ? (
              <div
                className={`py-5 sm:py-7 px-4 sm:px-5 rounded-2xl text-center text-xs border ${theme.box}`}
              >
                {theme.emoji && (
                  <div className="w-10 h-10 sm:w-11 sm:h-11 mx-auto mb-2 rounded-full bg-white/90 border border-black/5 flex items-center justify-center text-lg sm:text-xl shadow-2xs">
                    {theme.emoji}
                  </div>
                )}
                <p className={`font-bold text-sm ${theme.title}`}>{heading}</p>

                {blocks.length === 0 &&
                  unavailableReason?.code === "NO_WORKING_SHIFT" && (
                    <p className="text-[11px] text-zinc-600 mt-1 font-medium">
                      Descanso habitual ({selectedDateFormatted}). Atendemos en días laborales.
                    </p>
                  )}

                {blocks.length > 0 && (
                  <div className="mt-3 space-y-2 text-left max-w-md mx-auto">
                    {blocks.map((block) => {
                      const info = describeTimeOffBlock(block);
                      return (
                        <div
                          key={block.id}
                          className="p-3 rounded-xl bg-white/90 border border-zinc-200/80 shadow-2xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-bold text-zinc-900">
                            <span>
                              {info.badgeEmoji}{" "}
                              {selectedStaffId === "ANY" && block.staffName
                                ? `${block.staffName}: ${info.categoryTitle}`
                                : info.categoryTitle}
                            </span>
                            <span className="text-[11px] font-semibold text-zinc-600">
                              📅 {info.periodLabel}
                            </span>
                          </div>
                          {info.note && (
                            <div className="text-xs text-zinc-700 pt-1 border-t border-zinc-100 break-words leading-snug">
                              <span className="font-bold text-zinc-600">
                                Motivo / nota:{" "}
                              </span>
                              <span>{info.note}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {unavailableReason?.code !== "NO_WORKING_SHIFT" && (
                  <p className="text-[11px] opacity-85 mt-2 max-w-md mx-auto leading-relaxed">
                    {description}
                  </p>
                )}

                <div className="mt-3.5 flex flex-col sm:flex-row items-center justify-center gap-2">
                  {nextWorkingDate && (
                    <button
                      type="button"
                      onClick={() => onSelectDate(nextWorkingDate.dateStr)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-brand-primary text-brand-primary-fg text-xs font-bold shadow-sm hover:opacity-90 transition-all"
                    >
                      <span>Ver próximo día disponible ({nextWorkingDate.label})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {settings?.phoneWhatsapp && (
                    <a
                      href={`https://wa.me/${settings.phoneWhatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                        `Hola, quisiera consultar con el consultorio sobre disponibilidad de turnos o sobrecupo para ${selectedService?.name || "el servicio"} en fecha ${selectedDateFormatted}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline py-1.5 px-2"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>Consultar por WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <>
                {selectedStaffId !== "ANY" && timeOffNotices.length > 0 && (
                  <div className="mb-3 p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950 space-y-1.5">
                    {timeOffNotices.map((notice) => {
                      const info = describeTimeOffBlock(notice);
                      return (
                        <div key={notice.id} className="flex items-start gap-2">
                          <span className="shrink-0 mt-0.5">{info.badgeEmoji}</span>
                          <div className="min-w-0">
                            <span className="font-bold">{info.categoryTitle}:</span>{" "}
                            <span>{info.periodLabel}</span>
                            {info.note && (
                              <div className="text-[11px] text-amber-900 mt-0.5 break-words">
                                <span className="font-semibold">Motivo / nota:</span>{" "}
                                {info.note}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {shouldGroupByPeriod ? (
                  <div
                    role="group"
                    aria-labelledby={slotsGroupId}
                    className="space-y-3"
                  >
                    {slotGroups.map(({ id, label, Icon, iconClass, slots }) => (
                      <div key={id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-600 px-0.5">
                          <span className="inline-flex items-center gap-1.5">
                            <Icon className={`w-3.5 h-3.5 ${iconClass}`} />
                            <span>{label}</span>
                          </span>
                          <span className="text-zinc-400 tabular-nums">
                            {slots.length} {slots.length === 1 ? "turno" : "turnos"}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
                          {slots.map(renderSlotButton)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    role="group"
                    aria-labelledby={slotsGroupId}
                    className="grid grid-cols-4 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5"
                  >
                    {availableSlots.map(renderSlotButton)}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {(slotsLoading || availableSlots.length > 0) && (
        <div className="sticky bottom-0 z-20 -mx-3.5 px-3.5 sm:-mx-5 sm:px-5 md:mx-0 md:px-0 mt-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:pb-0 bg-white/95 backdrop-blur-sm border-t border-zinc-200/80 md:border-zinc-100 flex items-center justify-between gap-2.5">
          <div className="hidden sm:flex text-xs text-zinc-600 items-center gap-2">
            {selectedTime && availableSlots.includes(selectedTime) ? (
              <span className="inline-flex items-center gap-1.5 font-bold text-[#1F1F23] bg-zinc-100 px-3 py-1.5 rounded-full tabular-nums">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>
                  {selectedDateFormatted} · {selectedTime}
                </span>
              </span>
            ) : (
              <span className="text-[11px] text-zinc-500 font-medium">
                Elige un horario para continuar
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onContinue}
            disabled={
              !selectedTime ||
              !availableSlots.includes(selectedTime) ||
              availableSlots.length === 0
            }
            className="w-full sm:w-auto sm:min-w-[260px] rounded-full bg-brand-primary text-brand-primary-fg h-12 sm:h-14 font-semibold text-sm shadow-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed tabular-nums"
          >
            <span>
              Continuar al Resumen
              {selectedTime && availableSlots.includes(selectedTime) ? (
                <span className="sm:hidden"> · {selectedTime}</span>
              ) : null}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
