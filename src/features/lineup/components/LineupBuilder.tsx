"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Pitch, getPositionBarColor, getPositionCategory } from "./Pitch";
import { Player } from "@/types";
import {
  useLineupStore,
  FORMATIONS,
  FORMATION_CATEGORIES,
  ROLE_SORT_PRIORITY,
} from "../stores/useLineupStore";
import AlertModal from "@/components/AlertModal";
import {
  FolderIcon,
  BookmarkSquareIcon,
  TrashIcon,
  ShareIcon,
  XMarkIcon,
  PlusIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

const CUSTOM_OPTION_VALUE = "__custom__";

export default function LineupBuilder() {
  const {
    slots,
    updateSlot,
    moveSlotPosition,
    setSquad,
    squad,
    selectedTeamId,
    selectedSlotId,
    setSelectedSlotId,
    formation,
    isCustomFormation,
    setFormation,
    saveLineup,
    loadLineup,
  } = useLineupStore();

  const [showCardView, setShowCardView] = useState(false);
  const [showPickerModal, setShowPickerModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lineupName, setLineupName] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [myLineups, setMyLineups] = useState<
    Array<{
      lineupId: string;
      slug?: string | null;
      name: string;
      formation: string;
      updatedAt: string;
    }>
  >([]);
  const [isLoadingPlayers, setIsLoadingPlayers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [preferredFoot, setPreferredFoot] = useState<string | undefined>(
    undefined,
  );
  const [searchDebounceTimer, setSearchDebounceTimer] =
    useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (selectedTeamId) {
      fetchPlayersWithFilters(undefined, { search: searchQuery, preferredFoot });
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

  const [alertConfig, setAlertConfig] = useState<{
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
          const current = raw
            ? JSON.parse(raw)
            : { totalPlayed: 0, totalWins: 0, streak: 0, xp: 0 };
          current.xp = (current.xp || 0) + 50;
          localStorage.setItem(
            "user_stats_gamification",
            JSON.stringify(current),
          );
        } catch {
          // ignore
        }
      }

      setShowSaveModal(false);
      setLineupName("");
      showAlert("บันทึกแผนสำเร็จ", "บันทึก 11 ตัวจริงของคุณแล้ว (+50 XP)", "success");
    } catch {
      showAlert("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกแผนได้ กรุณาลองใหม่", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadLineup = async (id: string) => {
    try {
      await loadLineup(id);
      setShowLoadModal(false);
      showAlert("โหลดแผนสำเร็จ", "นำแผนที่บันทึกไว้ลงสนามเรียบร้อยแล้ว", "success");
    } catch {
      showAlert("เกิดข้อผิดพลาด", "ไม่สามารถโหลดแผนได้", "error");
    }
  };

  const handleDeleteLineup = async (id: string) => {
    try {
      const res = await fetch(`/api/lineups/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMyLineups((prev) => prev.filter((l) => l.lineupId !== id));
        showAlert("ลบแผนแล้ว", "ลบแผนการเล่นออกจากรายการเรียบร้อย", "info");
      }
    } catch {
      showAlert("เกิดข้อผิดพลาด", "ไม่สามารถลบแผนได้", "error");
    }
  };

  const handleCopyShareLink = (slugOrId: string) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/lineup/${slugOrId}`;
      navigator.clipboard.writeText(url);
      showAlert(
        "คัดลอกลิงก์แล้ว",
        "คัดลอกลิงก์แชร์แผนไปยังคลิปบอร์ดเรียบร้อย",
        "success",
      );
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

      showAlert("ดาวน์โหลด PDF แล้ว", "ส่งออกใบแผนการเล่นเรียบร้อย", "success");
    } catch {
      showAlert("เกิดข้อผิดพลาด", "ไม่สามารถดาวน์โหลด PDF ได้", "error");
    }
  };

  const fetchPlayersWithFilters = async (
    position?: string,
    filters?: { search: string; preferredFoot?: string },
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

      const res = await fetch(
        `/api/teams/${selectedTeamId}/players?${params.toString()}`,
      );
      const json = await res.json();
      setSquad(json.data || []);
    } catch (err) {
      console.error("Failed to fetch players:", err);
    } finally {
      setIsLoadingPlayers(false);
    }
  };

  const openSlotPicker = (slotId: string) => {
    setSelectedSlotId(slotId);
    setShowPickerModal(true);
  };

  const handlePickPlayer = (player: Player) => {
    const targetSlotId = selectedSlotId || slots.find((s) => !s.player)?.id;
    if (targetSlotId) {
      updateSlot(targetSlotId, player);
    }
    setShowPickerModal(false);
  };

  const lineSummary = useMemo(() => {
    const filledCount = slots.filter((s) => Boolean(s.player)).length;
    let def = 0;
    let mid = 0;
    let fwd = 0;
    for (const s of slots) {
      const cat = getPositionCategory(s.position);
      if (cat === "DEF") def++;
      else if (cat === "MID") mid++;
      else if (cat === "FWD") fwd++;
    }
    return { filledCount, def, mid, fwd };
  }, [slots]);

  const orderedSlots = useMemo(() => {
    return [...slots].sort((a, b) => {
      const pa = ROLE_SORT_PRIORITY[a.position] ?? 50;
      const pb = ROLE_SORT_PRIORITY[b.position] ?? 50;
      return pa - pb || a.x - b.x;
    });
  }, [slots]);

  const assignedPlayerIds = useMemo(
    () => new Set(slots.filter((s) => s.player).map((s) => s.player!.id)),
    [slots],
  );

  const selectedSlot = slots.find((s) => s.id === selectedSlotId);
  const selectValue = isCustomFormation ? CUSTOM_OPTION_VALUE : formation;

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT MAIN COLUMN: Clean Toolbar + Pitch */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 flex-wrap">
              <select
                aria-label="เลือกแผนการเล่น"
                value={selectValue}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val !== CUSTOM_OPTION_VALUE && FORMATIONS[val]) {
                    setFormation(val);
                  }
                }}
                className="bg-slate-950 border border-slate-700 text-white text-sm font-semibold rounded-md px-3 py-2 min-h-[38px] min-w-[132px] focus:outline-none focus:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/40 cursor-pointer"
              >
                {isCustomFormation && (
                  <optgroup label="Custom" className="bg-slate-900 text-white">
                    <option value={CUSTOM_OPTION_VALUE}>{formation}</option>
                  </optgroup>
                )}
                {Object.entries(FORMATION_CATEGORIES).map(
                  ([category, formations]) => (
                    <optgroup
                      key={category}
                      label={category}
                      className="bg-slate-900 text-white"
                    >
                      {formations.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </optgroup>
                  ),
                )}
              </select>

              {/* Live Formation Line Counts — flat, scannable, no nested card box or middle dots */}
              <div className="hidden sm:flex items-center gap-3.5 text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  DEF
                  <strong className="text-sky-400 font-bold tabular-nums">
                    {lineSummary.def}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  MID
                  <strong className="text-emerald-400 font-bold tabular-nums">
                    {lineSummary.mid}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  FWD
                  <strong className="text-rose-400 font-bold tabular-nums">
                    {lineSummary.fwd}
                  </strong>
                </span>
              </div>

              {/* Card View Toggle — clean inline switch without nested box */}
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs font-medium text-slate-300">
                  แสดงการ์ด
                </span>
                <span className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={showCardView}
                    onChange={(e) => setShowCardView(e.target.checked)}
                    className="sr-only peer"
                  />
                  <span className="w-8 h-4 rounded-full bg-slate-700 peer-checked:bg-emerald-600 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500 transition-colors" />
                  <span className="absolute left-0.5 top-0.5 w-3 h-3 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
                </span>
              </label>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleClearPitch}
                className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-600/10 active:scale-[0.98] text-xs font-semibold transition-[color,background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <TrashIcon className="w-4 h-4" />
                <span>ล้างทั้งหมด</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowLoadModal(true);
                  fetchMyLineups();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-md bg-slate-950 hover:bg-slate-800 active:scale-[0.98] border border-slate-800 text-slate-200 text-xs font-semibold transition-[background-color,border-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <FolderIcon className="w-4 h-4 text-emerald-400" />
                <span>ทีมของฉัน</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSaveModal(true)}
                className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-md bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs font-semibold transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <BookmarkSquareIcon className="w-4 h-4" />
                <span>บันทึกแผน</span>
              </button>
            </div>
          </div>

          {/* Pitch Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 sm:p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                ลากนักเตะย้ายโซนได้อิสระ แผนจะปรับอัตโนมัติ (วางทับตำแหน่งเดิมเพื่อสลับตัว)
              </span>
              <span className="font-semibold text-slate-300 tabular-nums">
                <span className="text-emerald-400">
                  {lineSummary.filledCount}
                </span>{" "}
                / 11
              </span>
            </div>

            <Pitch
              slots={slots}
              selectedSlotId={selectedSlotId}
              onSlotClick={openSlotPicker}
              onMoveSlot={moveSlotPosition}
              onRemovePlayer={(slotId) => updateSlot(slotId, null)}
              showCardView={showCardView}
            />
          </div>
        </div>

        {/* RIGHT SIDEBAR: Starting XI Roster Table */}
        <aside className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-lg shadow-sm overflow-hidden lg:sticky lg:top-20">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              11 ตัวจริง ({formation})
            </h2>
            <span className="text-xs font-semibold text-emerald-400 tabular-nums">
              {lineSummary.filledCount}/11
            </span>
          </div>

          <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-400">
            <div className="flex items-center gap-3">
              <span className="w-12">ตำแหน่ง</span>
              <span>นักเตะ</span>
            </div>
            <span>จัดการ</span>
          </div>

          <div className="divide-y divide-slate-800">
            {orderedSlots.map((slot) => {
              const isSelected = selectedSlotId === slot.id;
              return (
                <div
                  key={slot.id}
                  onClick={() => openSlotPicker(slot.id)}
                  className={`px-4 py-2.5 flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${
                    isSelected ? "bg-emerald-500/10" : "hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex items-center gap-2 w-12 shrink-0">
                      <span
                        className={`w-1 h-4 rounded-full shrink-0 ${getPositionBarColor(
                          slot.position,
                        )}`}
                      />
                      <span className="font-bold text-slate-200">
                        {slot.position}
                      </span>
                    </div>

                    {slot.player ? (
                      <span className="font-medium text-white truncate">
                        {slot.player.name}
                      </span>
                    ) : (
                      <span className="text-slate-500">ว่าง</span>
                    )}
                  </div>

                  <div className="shrink-0">
                    {slot.player ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateSlot(slot.id, null);
                        }}
                        aria-label={`ลบ ${slot.player.name}`}
                        className="w-6 h-6 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 inline-flex items-center justify-center cursor-pointer"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openSlotPicker(slot.id);
                        }}
                        aria-label={`เพิ่มนักเตะตำแหน่ง ${slot.position}`}
                        className="w-6 h-6 rounded bg-slate-950 border border-slate-700 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 inline-flex items-center justify-center cursor-pointer"
                      >
                        <PlusIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Player Picker Modal */}
      {showPickerModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
          onClick={() => setShowPickerModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md max-h-[82vh] flex flex-col shadow-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  เลือกนักเตะ {selectedSlot ? `(${selectedSlot.position})` : ""}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  คลิกนักเตะเพื่อส่งลงตำแหน่งนี้ทันที
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPickerModal(false)}
                aria-label="ปิด"
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-800 space-y-2.5">
              <div className="relative">
                <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  placeholder="ค้นหาชื่อนักเตะ..."
                  value={searchQuery}
                  onChange={(e) => {
                    const q = e.target.value;
                    setSearchQuery(q);
                    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
                    const timer = setTimeout(() => {
                      fetchPlayersWithFilters(undefined, {
                        search: q,
                        preferredFoot,
                      });
                    }, 250);
                    setSearchDebounceTimer(timer);
                  }}
                  className="w-full input-dark pl-9 text-sm py-2"
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400 mr-1">เท้าถนัด:</span>
                {["ALL", "Left", "Right"].map((foot) => {
                  const isCurrent =
                    (foot === "ALL" && !preferredFoot) ||
                    preferredFoot === foot;
                  return (
                    <button
                      type="button"
                      key={foot}
                      onClick={() => {
                        const nextFoot = foot === "ALL" ? undefined : foot;
                        setPreferredFoot(nextFoot);
                        fetchPlayersWithFilters(undefined, {
                          search: searchQuery,
                          preferredFoot: nextFoot,
                        });
                      }}
                      className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                        isCurrent
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800"
                      }`}
                    >
                      {foot === "ALL" ? "ทั้งหมด" : foot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-2 custom-scrollbar">
              {isLoadingPlayers ? (
                <div className="space-y-2">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="h-14 bg-slate-950/70 rounded-md animate-pulse"
                    />
                  ))}
                </div>
              ) : squad.length === 0 ? (
                <p className="text-center text-slate-400 text-xs py-10">
                  ไม่พบนักเตะที่ตรงกับการค้นหา
                </p>
              ) : (
                squad.map((player) => {
                  const isAssigned = assignedPlayerIds.has(player.id);
                  const showImage =
                    player.image && !player.image.includes("default.jpg");
                  return (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => handlePickPlayer(player)}
                      className="w-full flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0 flex items-center justify-center">
                          {showImage ? (
                            <img
                              src={player.image || undefined}
                              alt={player.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold text-emerald-400">
                              {player.name.charAt(0)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {player.name}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {player.position}
                          </div>
                        </div>
                      </div>

                      {isAssigned && (
                        <span className="px-2 py-0.5 rounded bg-emerald-600/20 text-emerald-400 text-[10px] font-semibold shrink-0">
                          อยู่ในสนาม
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-slate-900 p-6 rounded-xl w-full max-w-sm border border-slate-800 shadow-md"
          >
            <h3 className="text-lg font-bold text-white mb-1.5">
              บันทึกแผนการเล่น
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              ตั้งชื่อแผนของคุณเพื่อเก็บไว้ในโปรไฟล์และแชร์ได้
            </p>
            <input
              type="text"
              placeholder="เช่น 4-3-3 ชุดใหญ่"
              className="w-full input-dark mb-5"
              value={lineupName}
              onChange={(e) => setLineupName(e.target.value)}
              autoFocus
            />
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <span className="text-xs text-slate-500">
                รับ +50 XP เมื่อบันทึก
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 min-h-[40px] rounded-md text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || !lineupName.trim()}
                  className="px-4 min-h-[40px] bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-md disabled:opacity-40 cursor-pointer"
                >
                  {isSaving ? "กำลังบันทึก..." : "บันทึกแผน"}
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
              <h3 className="text-lg font-bold text-white">ทีมของฉัน</h3>
              <button
                type="button"
                onClick={() => setShowLoadModal(false)}
                aria-label="ปิด"
                className="text-slate-400 hover:text-white p-1.5 rounded-md hover:bg-slate-800 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-slate-800 custom-scrollbar pr-1">
              {myLineups.length === 0 ? (
                <p className="text-center text-slate-400 py-10 text-sm">
                  ยังไม่มีแผนที่บันทึกไว้ ลองจัด 11 ตัวจริงแล้วกดบันทึกได้เลย
                </p>
              ) : (
                myLineups.map((l) => (
                  <div
                    key={l.lineupId}
                    className="py-4 first:pt-0 flex flex-col gap-3"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-white text-sm truncate">
                          {l.name}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {l.formation} — อัปเดต{" "}
                          {new Date(l.updatedAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyShareLink(l.slug || l.lineupId)}
                          className="p-2 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                          title="คัดลอกลิงก์แชร์"
                        >
                          <ShareIcon className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLineup(l.lineupId)}
                          className="p-2 rounded-md bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                          title="ลบแผน"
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
                        โหลดลงสนาม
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
    </>
  );
}
