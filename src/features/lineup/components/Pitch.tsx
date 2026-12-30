"use client";

import React, { useRef, useState } from "react";
import { LineupSlot } from "@/types";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import {
  DRAG_BOUNDS,
  POSITION_ZONES,
  getRoleFromPosition,
} from "../stores/useLineupStore";

interface PitchProps {
  slots: LineupSlot[];
  selectedSlotId: string | null;
  onSlotClick: (slotId: string) => void;
  onMoveSlot: (slotId: string, x: number, y: number) => void;
  onRemovePlayer?: (slotId: string) => void;
  showCardView?: boolean;
}

export const getPositionCategory = (position: string): string => {
  const pos = position.toUpperCase();
  if (pos === "GK" || pos.includes("GOAL") || pos.includes("KEEPER")) return "GK";
  if (
    ["CB", "LCB", "RCB", "LB", "RB", "LWB", "RWB", "SW"].includes(pos) ||
    pos.includes("BACK") ||
    pos.includes("DEFENDER")
  )
    return "DEF";
  if (
    [
      "CDM",
      "LDM",
      "RDM",
      "CM",
      "LCM",
      "RCM",
      "CAM",
      "LAM",
      "RAM",
      "LM",
      "RM",
      "DM",
    ].includes(pos) ||
    pos.includes("MID")
  )
    return "MID";
  if (
    ["ST", "LS", "RS", "CF", "LW", "RW", "LF", "RF", "SS"].includes(pos) ||
    pos.includes("FORWARD") ||
    pos.includes("WINGER") ||
    pos.includes("STRIKER") ||
    pos.includes("ATTACK")
  )
    return "FWD";
  return "ANY";
};

export const getPositionAccent = (position: string): string => {
  const cat = getPositionCategory(position);
  if (cat === "GK") return "bg-amber-500 text-slate-950";
  if (cat === "DEF") return "bg-sky-600 text-white";
  if (cat === "MID") return "bg-emerald-600 text-white";
  if (cat === "FWD") return "bg-rose-600 text-white";
  return "bg-slate-600 text-white";
};

export const getPositionBarColor = (position: string): string => {
  const cat = getPositionCategory(position);
  if (cat === "GK") return "bg-amber-500";
  if (cat === "DEF") return "bg-sky-500";
  if (cat === "MID") return "bg-emerald-500";
  if (cat === "FWD") return "bg-rose-500";
  return "bg-slate-500";
};

interface DragState {
  slotId: string;
  startClientX: number;
  startClientY: number;
  initialX: number;
  initialY: number;
  currentX: number;
  currentY: number;
  liveRole: string;
  hasMoved: boolean;
}

export const Pitch: React.FC<PitchProps> = ({
  slots,
  selectedSlotId,
  onSlotClick,
  onMoveSlot,
  onRemovePlayer,
  showCardView = false,
}) => {
  const pitchRef = useRef<HTMLDivElement | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const handleSlotPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    slot: LineupSlot,
  ) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;

    // GK cannot be dragged; clicking opens player picker
    if (slot.position === "GK") {
      e.stopPropagation();
      onSlotClick(slot.id);
      return;
    }

    const pitchEl = pitchRef.current;
    if (!pitchEl) return;

    e.stopPropagation();
    const rect = pitchEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const initial: DragState = {
      slotId: slot.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialX: slot.x,
      initialY: slot.y,
      currentX: slot.x,
      currentY: slot.y,
      liveRole: slot.position,
      hasMoved: false,
    };

    dragRef.current = initial;
    setDragState(initial);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      const dxPx = moveEvent.clientX - current.startClientX;
      const dyPx = moveEvent.clientY - current.startClientY;

      if (!current.hasMoved && Math.hypot(dxPx, dyPx) < 5) {
        return;
      }

      moveEvent.preventDefault();

      const nextX = Math.max(
        DRAG_BOUNDS.left,
        Math.min(DRAG_BOUNDS.right, current.initialX + (dxPx / rect.width) * 100),
      );
      const nextY = Math.max(
        DRAG_BOUNDS.top,
        Math.min(
          DRAG_BOUNDS.gkTop - 0.5,
          current.initialY + (dyPx / rect.height) * 100,
        ),
      );
      const nextRole = getRoleFromPosition(nextX, nextY);

      const updated: DragState = {
        ...current,
        currentX: nextX,
        currentY: nextY,
        liveRole: nextRole,
        hasMoved: true,
      };
      dragRef.current = updated;
      setDragState(updated);
    };

    const handlePointerUp = () => {
      const finalDrag = dragRef.current;
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);

      dragRef.current = null;
      setDragState(null);

      if (!finalDrag) return;

      if (finalDrag.hasMoved) {
        onMoveSlot(finalDrag.slotId, finalDrag.currentX, finalDrag.currentY);
      } else {
        onSlotClick(finalDrag.slotId);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: false });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  // Exact FIFAaddict role zone rectangle while dragging
  const activeZone =
    dragState && dragState.hasMoved
      ? POSITION_ZONES[dragState.liveRole] || null
      : null;

  // Check if releasing now will swap with an existing occupant of liveRole
  const swapTargetSlotId =
    dragState && dragState.hasMoved
      ? slots.find(
          (s) => s.id !== dragState.slotId && s.position === dragState.liveRole,
        )?.id || null
      : null;

  return (
    <div
      ref={pitchRef}
      style={{ height: "640px", touchAction: "none" }}
      className="pitch-canvas relative w-full max-w-[580px] mx-auto rounded-lg overflow-hidden border border-slate-700 shadow-sm select-none"
    >
      {/* Stadium Turf */}
      <div className="absolute inset-0 bg-[#3d7024]" />
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent, transparent 48px, rgba(0,0,0,0.16) 48px, rgba(0,0,0,0.16) 96px)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/20 pointer-events-none" />

      {/* Field Markings */}
      <div className="absolute inset-3 border-2 border-white/30 rounded-sm pointer-events-none" />
      <div className="absolute top-1/2 left-3 right-3 h-0.5 bg-white/30 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 border-2 border-white/30 rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/40 rounded-full pointer-events-none" />

      {/* Penalty Boxes */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-52 h-24 border-2 border-white/30 border-t-0 pointer-events-none" />
      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-10 border-2 border-white/30 border-t-0 pointer-events-none" />
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-52 h-24 border-2 border-white/30 border-b-0 pointer-events-none" />
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-24 h-10 border-2 border-white/30 border-b-0 pointer-events-none" />

      {/* Exact Role Zone Highlight Rectangle (FIFAaddict style) */}
      {activeZone && dragState && (
        <div
          className="absolute rounded-md bg-emerald-400/20 border border-emerald-300/70 transition-all duration-100 pointer-events-none flex items-start justify-end p-1.5 z-0"
          style={{
            left: `${activeZone.left}%`,
            top: `${activeZone.top}%`,
            width: `${activeZone.right - activeZone.left}%`,
            height: `${activeZone.bottom - activeZone.top}%`,
          }}
        >
          <span className="px-1.5 py-0.5 rounded bg-slate-950/80 text-[10px] font-bold text-white leading-none">
            {dragState.liveRole}
          </span>
        </div>
      )}

      {/* Slots */}
      {slots.map((slot) => {
        const isDraggingThis =
          dragState?.slotId === slot.id && dragState.hasMoved;
        const isSwapTarget = swapTargetSlotId === slot.id;
        const isSelected = selectedSlotId === slot.id;
        const isGK = slot.position === "GK";

        const x = isDraggingThis ? dragState.currentX : slot.x;
        const y = isDraggingThis ? dragState.currentY : slot.y;
        const displayRole = isDraggingThis ? dragState.liveRole : slot.position;

        const hasPlayer = !!slot.player;
        const displayName =
          slot.player?.name
            ?.replace(/\s*\(\d+\)$/, "")
            .split(" ")
            .slice(-1)[0] || "";
        const showImage =
          slot.player?.image && !slot.player.image.includes("default.jpg");

        return (
          <div
            key={slot.id}
            onPointerDown={(e) => handleSlotPointerDown(e, slot)}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: "translate(-50%, -50%)",
            }}
            className={clsx(
              "absolute select-none group",
              isDraggingThis
                ? "z-50 transition-none cursor-grabbing scale-105"
                : "z-10 hover:z-30 transition-[left,top] duration-250 ease-out",
              isGK ? "cursor-pointer" : !isDraggingThis && "cursor-grab",
            )}
          >
            {hasPlayer ? (
              showCardView ? (
                <div
                  className={clsx(
                    "relative w-[78px] sm:w-[86px] rounded-lg bg-slate-900 border px-1.5 py-2 flex flex-col items-center shadow-md transition-colors",
                    isSwapTarget
                      ? "border-amber-400 ring-2 ring-amber-400/80"
                      : isSelected || isDraggingThis
                        ? "border-emerald-400 ring-2 ring-emerald-400/70"
                        : "border-slate-700 hover:border-emerald-400/80",
                  )}
                >
                  {onRemovePlayer && !isDraggingThis && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemovePlayer(slot.id);
                      }}
                      aria-label={`ลบ ${displayName}`}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-950 border border-slate-700 text-white hover:bg-rose-600 hover:border-rose-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                    >
                      <XMarkIcon className="w-3 h-3" />
                    </button>
                  )}

                  <span
                    className={clsx(
                      "px-1.5 py-0.5 rounded text-[10px] font-bold leading-none mb-1.5",
                      getPositionAccent(displayRole),
                    )}
                  >
                    {displayRole}
                  </span>

                  <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-600 bg-slate-800 mb-1 shrink-0">
                    {showImage ? (
                      <img
                        src={slot.player!.image || undefined}
                        alt={displayName}
                        draggable={false}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    ) : (
                      <div className="w-full h-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xs pointer-events-none">
                        {displayName.charAt(0)}
                      </div>
                    )}
                  </div>

                  <span className="text-[11px] font-semibold text-white truncate max-w-full leading-tight pointer-events-none">
                    {displayName}
                  </span>
                </div>
              ) : (
                /* Floating portrait + name directly on the turf (no numbers, no heavy box) */
                <div
                  className={clsx(
                    "relative flex flex-col items-center px-1 py-0.5 rounded-lg transition-transform duration-150",
                    isSwapTarget
                      ? "ring-2 ring-amber-400"
                      : isSelected || isDraggingThis
                        ? "ring-2 ring-emerald-400"
                        : "",
                  )}
                >
                  {onRemovePlayer && !isDraggingThis && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemovePlayer(slot.id);
                      }}
                      aria-label={`ลบ ${displayName}`}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-slate-950/90 border border-white/25 text-white hover:bg-rose-600 hover:border-rose-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer z-10"
                    >
                      <XMarkIcon className="w-3 h-3" />
                    </button>
                  )}

                  <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full overflow-hidden ring-1 ring-white/40 bg-slate-800 drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">
                    {showImage ? (
                      <img
                        src={slot.player!.image || undefined}
                        alt={displayName}
                        draggable={false}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    ) : (
                      <div className="w-full h-full bg-emerald-600 flex items-center justify-center text-white font-bold text-base pointer-events-none">
                        {displayName.charAt(0)}
                      </div>
                    )}
                  </div>

                  <span className="mt-1 text-[12px] font-bold text-white whitespace-nowrap max-w-[108px] truncate pointer-events-none [text-shadow:0_1px_4px_rgba(0,0,0,0.9)]">
                    {displayName}
                  </span>
                </div>
              )
            ) : (
              <div
                className={clsx(
                  "w-[64px] sm:w-[70px] h-[72px] sm:h-[78px] rounded-lg flex flex-col items-center justify-between py-2 px-1.5 transition-colors shadow-md bg-slate-900",
                  isSwapTarget
                    ? "ring-2 ring-amber-400 border border-amber-400"
                    : isSelected || isDraggingThis
                      ? "ring-2 ring-emerald-400 border border-emerald-400"
                      : "border border-slate-700 hover:border-emerald-400",
                )}
              >
                <span className="px-1.5 py-0.5 rounded bg-slate-950 text-[10px] font-bold text-white tracking-wide leading-none">
                  {displayRole}
                </span>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSlotClick(slot.id);
                  }}
                  aria-label={`เพิ่มนักเตะตำแหน่ง ${displayRole}`}
                  className="w-7 h-7 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center text-white hover:border-emerald-400 hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  <PlusIcon className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
