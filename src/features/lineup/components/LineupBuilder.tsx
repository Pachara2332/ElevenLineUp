"use client";
import React, { useEffect, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  pointerWithin,
  closestCenter,
  CollisionDetection,
} from "@dnd-kit/core";
import { Pitch, getPositionCategory } from "./Pitch";
import { DraggablePlayer } from "./DraggablePlayer";
import { Player, LineupSlot } from "@/types";
import { useLineupStore, FORMATION_CATEGORIES } from "../stores/useLineupStore";
import AlertModal from "@/components/AlertModal";
import {
  FolderIcon,
  BookmarkSquareIcon,
  TrashIcon,
  ShareIcon,
  ArrowPathIcon,
  AdjustmentsHorizontalIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

export default function LineupBuilder() {
  const {
    slots,
    updateSlot,
    setSquad,
    squad,
    selectedTeamId,
    selectedSlotId,
    setSelectedSlotId,
    formation,
    setFormation,
    saveLineup,
    loadLineup,
  } = useLineupStore();

  const [isSaving, setIsSaving] = React.useState(false);
  const [lineupName, setLineupName] = React.useState("");
  const [showSaveModal, setShowSaveModal] = React.useState(false);
  const [showLoadModal, setShowLoadModal] = React.useState(false);
  const [myLineups, setMyLineups] = React.useState<
    Array<{
      lineupId: string;
      slug?: string | null;
      name: string;
      formation: string;
      updatedAt: string;
    }>
  >([]);
  const [isLoadingPlayers, setIsLoadingPlayers] = React.useState(false);
  const [draggedPlayer, setDraggedPlayer] = useState<Player | null>(null);
  const [searchDebounceTimer, setSearchDebounceTimer] = useState<NodeJS.Timeout | null>(null);
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  const [activeFilters, setActiveFilters] = useState<{
    search: string;
    preferredFoot?: string;
  }>({
    search: "",
  });

  useEffect(() => {
    if (selectedTeamId) {
      fetchPlayersWithFilters(undefined, activeFilters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTeamId]);

  const fetchMyLineups = async () => {
    try {
      const res = await fetch("/api/lineups");
      if (res.ok) {
        const json = await res.json();
        setMyLineups(json.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch lineups", error);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const player = event.active.data.current as Player;
    setDraggedPlayer(player);
  };

  const normalizePosition = (position?: string) =>
    String(position || "").toUpperCase().trim();

  const isPositionCompatible = (playerPosition?: string, slotPosition?: string) => {
    const playerPos = normalizePosition(playerPosition);
    const slotPos = normalizePosition(slotPosition);
    const playerCategory = getPositionCategory(playerPos);
    const slotCategory = getPositionCategory(slotPos);

    if (playerCategory === "GK" || slotCategory === "GK") {
      return playerCategory === slotCategory;
    }

    if (playerCategory !== slotCategory) {
      return false;
    }

    if (slotCategory === "DEF") {
      if (slotPos === "LB" || slotPos === "LWB") {
        return ["LB", "LWB"].includes(playerPos) || playerPos.includes("LEFT-BACK");
      }
      if (slotPos === "RB" || slotPos === "RWB") {
        return ["RB", "RWB"].includes(playerPos) || playerPos.includes("RIGHT-BACK");
      }
      if (slotPos === "LCB") {
        return ["LCB", "CB"].includes(playerPos) || playerPos.includes("CENTRE-BACK");
      }
      if (slotPos === "RCB") {
        return ["RCB", "CB"].includes(playerPos) || playerPos.includes("CENTRE-BACK");
      }
      if (slotPos === "CB") {
        return ["CB", "LCB", "RCB"].includes(playerPos) || playerPos.includes("CENTRE-BACK");
      }
    }

    return true;
  };

  const collisionDetection: CollisionDetection = (args) => {
    const player = args.active.data.current as Player | undefined;

    const compatibleDroppableContainers = args.droppableContainers.filter((container) => {
      const slot = slots.find((s) => s.id === container.id);
      if (!slot || !player) return false;
      return isPositionCompatible(player.position, slot.position);
    });

    const pointerHits = pointerWithin({
      ...args,
      droppableContainers: compatibleDroppableContainers,
    });
    if (pointerHits.length > 0) return pointerHits;

    return closestCenter({
      ...args,
      droppableContainers: compatibleDroppableContainers,
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedPlayer(null);

    if (over && active.data.current) {
      const player = active.data.current as Player;
      const targetSlot = slots.find((s) => s.id === over.id) as LineupSlot;

      if (targetSlot) {
        if (!isPositionCompatible(player.position, targetSlot.position)) return;

        const sourceIdMatch = String(active.id).match(/pitch-player-(.+)/);
        if (sourceIdMatch) {
          const sourceSlotId = sourceIdMatch[1];
          if (sourceSlotId === over.id) return;

          const sourceSlot = slots.find((s) => s.id === sourceSlotId);
          const currentPlayerInTarget = targetSlot.player;

          updateSlot(over.id as string, player);

          if (currentPlayerInTarget && sourceSlot) {
            const isTargetPlayerGK =
              currentPlayerInTarget.position?.toUpperCase().includes("GOAL") ||
              currentPlayerInTarget.position?.toUpperCase() === "GK";
            const isSourceSlotGK = sourceSlot.position === "GK";

            if (
              isTargetPlayerGK === isSourceSlotGK &&
              isPositionCompatible(currentPlayerInTarget.position, sourceSlot.position)
            ) {
              updateSlot(sourceSlotId, currentPlayerInTarget);
            } else {
              updateSlot(sourceSlotId, null);
            }
          } else if (sourceSlot) {
            updateSlot(sourceSlotId, null);
          }
        } else {
          updateSlot(over.id as string, player);
        }
      }
    }
  };

  const [alertConfig, setAlertConfig] = React.useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "success" | "error" | "info";
  }>({ isOpen: false, title: "", message: "", type: "info" });

  const showAlert = (
    title: string,
    message: string,
    type: "success" | "error" | "info" = "info",
  ) => {
    setAlertConfig({ isOpen: true, title, message, type });
  };

  const handleSave = async () => {
    if (!lineupName.trim()) return;
    setIsSaving(true);
    try {
      await saveLineup(lineupName.trim());

      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("user_stats_gamification");
          const current = raw ? JSON.parse(raw) : { totalPlayed: 0, totalWins: 0, streak: 0, xp: 0 };
          current.xp = (current.xp || 0) + 50;
          localStorage.setItem("user_stats_gamification", JSON.stringify(current));
        } catch {
          // ignore
        }
      }

      setShowSaveModal(false);
      setLineupName("");
      showAlert("Lineup Saved", "Your starting XI has been saved and +50 XP awarded.", "success");
    } catch (err) {
      console.error("Save lineup error:", err);
      showAlert("Error", "Failed to save lineup. Please try again.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadLineup = async (id: string) => {
    try {
      await loadLineup(id);
      setShowLoadModal(false);
      showAlert("Lineup Loaded", "Your saved lineup is now on the pitch.", "success");
    } catch (err) {
      console.error("Load lineup error:", err);
      showAlert("Error", "Failed to load lineup.", "error");
    }
  };

  const handleDeleteLineup = async (id: string) => {
    try {
      const res = await fetch(`/api/lineups/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMyLineups((prev) => prev.filter((l) => l.lineupId !== id));
        showAlert("Lineup Deleted", "The saved formation has been removed.", "info");
      }
    } catch (err) {
      console.error("Delete error:", err);
      showAlert("Error", "Failed to delete lineup.", "error");
    }
  };

  const handleCopyShareLink = (slugOrId: string) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/lineup/${slugOrId}`;
      navigator.clipboard.writeText(url);
      showAlert("Link Copied", "Public lineup link copied to clipboard.", "success");
    }
  };

  const handleClearPitch = () => {
    slots.forEach((slot) => {
      if (slot.player) {
        updateSlot(slot.id, null);
      }
    });
    setSelectedSlotId(null);
  };

  const handleDownloadPDF = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/lineups/${id}/pdf`);
      if (!res.ok) throw new Error("Failed to generate PDF");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name || "lineup"}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);

      showAlert("PDF Downloaded", "Your lineup sheet has been exported.", "success");
    } catch (err) {
      console.error("Download PDF error:", err);
      showAlert("Error", "Failed to download PDF.", "error");
    }
  };

  const fetchPlayersWithFilters = async (
    position?: string,
    filters?: typeof activeFilters,
  ) => {
    if (!selectedTeamId) return;

    setIsLoadingPlayers(true);
    try {
      const params = new URLSearchParams();
      if (position) params.append("position", position);
      if (filters) {
        if (filters.search) params.append("search", filters.search);
        if (filters.preferredFoot) params.append("foot", filters.preferredFoot);
      }

      const res = await fetch(`/api/teams/${selectedTeamId}/players?${params.toString()}`);
      const json = await res.json();
      setSquad(json.data || []);
    } catch (err) {
      console.error("Failed to fetch players:", err);
    } finally {
      setIsLoadingPlayers(false);
    }
  };

  const handleSlotClick = async (slotId: string) => {
    if (selectedSlotId === slotId) {
      setSelectedSlotId(null);
      await fetchPlayersWithFilters(undefined, activeFilters);
      return;
    }

    setSelectedSlotId(slotId);
    const slot = slots.find((s) => s.id === slotId);
    if (!slot || !selectedTeamId) return;

    await fetchPlayersWithFilters(slot.position, activeFilters);
  };

  const selectedSlot = slots.find((s) => s.id === selectedSlotId);

  return (
    <DndContext
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col gap-5">
        {/* Top Command Bar */}
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <span>Formation</span>
              <select
                value={formation}
                onChange={(e) => setFormation(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-emerald-400 text-xs font-semibold rounded-md px-3 py-2 min-h-[38px] focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                {Object.entries(FORMATION_CATEGORIES).map(([category, formations]) => (
                  <optgroup key={category} label={category} className="bg-slate-900 text-white">
                    {formations.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleClearPitch}
              className="text-slate-300 hover:text-rose-400 text-xs font-semibold flex items-center gap-1.5 px-3 min-h-[38px] rounded-md bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer"
            >
              <ArrowPathIcon className="w-4 h-4" />
              <span>Clear XI</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setShowLoadModal(true);
                fetchMyLineups();
              }}
              className="px-3.5 min-h-[40px] rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <FolderIcon className="w-4 h-4 text-emerald-400" />
              <span>My Lineups</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSaveModal(true)}
              className="px-4 min-h-[40px] rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <BookmarkSquareIcon className="w-4 h-4" />
              <span>Save Lineup</span>
            </button>
          </div>
        </div>

        {/* Workspace: Pitch + Squad Drawer */}
        <div className="flex flex-col lg:flex-row gap-5 min-h-[680px]">
          <div className="flex-grow flex items-center justify-center bg-slate-900 rounded-lg p-4 sm:p-6 border border-slate-800 shadow-sm">
            <Pitch
              slots={slots}
              selectedSlotId={selectedSlotId}
              onSlotClick={handleSlotClick}
              draggedPosition={draggedPlayer?.position}
            />
          </div>

          {/* Squad Roster Sidebar */}
          <aside className="w-full lg:w-[340px] bg-slate-900 p-5 rounded-lg border border-slate-800 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <p className="text-xs text-slate-400">
                  {selectedSlot ? "Filtering by position" : "Club roster"}
                </p>
                <h2 className="text-lg font-bold text-white">
                  {selectedSlot ? selectedSlot.position : "Full Squad"}
                </h2>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full tabular-nums">
                {squad.length}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Search player name..."
                  value={activeFilters.search}
                  onChange={(e) => {
                    const newFilters = { ...activeFilters, search: e.target.value };
                    setActiveFilters(newFilters);

                    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);

                    const timer = setTimeout(() => {
                      fetchPlayersWithFilters(selectedSlot?.position, newFilters);
                    }, 300);

                    setSearchDebounceTimer(timer);
                  }}
                  className="flex-1 input-dark text-xs py-2"
                />

                <button
                  type="button"
                  onClick={() => setShowFilterDrawer(!showFilterDrawer)}
                  aria-label="Toggle filters"
                  className={`w-10 h-10 rounded-md border inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    showFilterDrawer
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <AdjustmentsHorizontalIcon className="w-4 h-4" />
                </button>
              </div>

              {showFilterDrawer && (
                <div className="p-3 rounded-md bg-slate-950/70 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Preferred foot</span>
                  <div className="flex gap-1">
                    {["ALL", "Left", "Right"].map((foot) => {
                      const isCurrent =
                        (foot === "ALL" && !activeFilters.preferredFoot) ||
                        activeFilters.preferredFoot === foot;
                      return (
                        <button
                          type="button"
                          key={foot}
                          onClick={() => {
                            const newFilters = {
                              ...activeFilters,
                              preferredFoot: foot === "ALL" ? undefined : foot,
                            };
                            setActiveFilters(newFilters);
                            fetchPlayersWithFilters(selectedSlot?.position, newFilters);
                          }}
                          className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                            isCurrent
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-800 text-slate-300 hover:text-white"
                          }`}
                        >
                          {foot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 overflow-y-auto pr-1 custom-scrollbar flex-1 max-h-[560px]">
              {isLoadingPlayers ? (
                <div className="space-y-2 py-2">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-14 bg-slate-950/70 rounded-md animate-pulse" />
                  ))}
                </div>
              ) : squad.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  {selectedSlot
                    ? `No ${selectedSlot.position} players available.`
                    : "Select a position on the pitch to filter players."}
                </div>
              ) : (
                squad.map((player) => <DraggablePlayer key={player.id} player={player} />)
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-slate-900 p-6 rounded-xl w-full max-w-sm border border-slate-800 shadow-md"
          >
            <h3 className="text-lg font-bold text-white mb-1.5">Save Lineup</h3>
            <p className="text-xs text-slate-400 mb-4">
              Name your formation to save it to your profile.
            </p>
            <input
              type="text"
              placeholder="e.g. Derby Starting XI"
              className="w-full input-dark mb-5"
              value={lineupName}
              onChange={(e) => setLineupName(e.target.value)}
              autoFocus
            />
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <span className="text-xs text-slate-500">+50 XP on save</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 min-h-[40px] rounded-md text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || !lineupName.trim()}
                  className="px-4 min-h-[40px] bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-md disabled:opacity-40 cursor-pointer"
                >
                  {isSaving ? "Saving..." : "Save XI"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* My Lineups Modal */}
      {showLoadModal && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-slate-900 p-6 rounded-xl w-full max-w-lg max-h-[85vh] flex flex-col border border-slate-800 shadow-md"
          >
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Saved Formations</h3>
              <button
                type="button"
                onClick={() => setShowLoadModal(false)}
                aria-label="Close saved formations"
                className="text-slate-400 hover:text-white p-1.5 rounded-md hover:bg-slate-800 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-slate-800 custom-scrollbar pr-1">
              {myLineups.length === 0 ? (
                <p className="text-center text-slate-400 py-10 text-sm">
                  No saved lineups yet. Build your starting XI and save it here.
                </p>
              ) : (
                myLineups.map((l) => (
                  <div key={l.lineupId} className="py-4 first:pt-0 flex flex-col gap-3">
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-white text-sm truncate">{l.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {l.formation} — Updated {new Date(l.updatedAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyShareLink(l.slug || l.lineupId)}
                          className="p-2 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                          title="Copy Share Link"
                        >
                          <ShareIcon className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLineup(l.lineupId)}
                          className="p-2 rounded-md bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                          title="Delete Lineup"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadLineup(l.lineupId)}
                        className="flex-1 min-h-[38px] bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Load to Pitch
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPDF(l.lineupId, l.name)}
                        className="px-4 min-h-[38px] bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Export PDF
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <AlertModal
        isOpen={alertConfig.isOpen}
        onClose={() => setAlertConfig((prev) => ({ ...prev, isOpen: false }))}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </DndContext>
  );
}
