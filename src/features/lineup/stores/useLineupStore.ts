import { create } from "zustand";
import type { LineupSlot, Player } from "../../../types/index.ts";

export interface RoleZone {
  left: number;
  right: number;
  top: number;
  bottom: number;
  centerX: number;
  centerY: number;
}

export const DRAG_BOUNDS = {
  left: 5,
  right: 95,
  top: 10,
  bottom: 82,
  gkTop: 82,
  gkBottom: 95,
} as const;

// Exact normalized role zones (x: 0..1 left-to-right, y: 0..1 bottom-to-top)
const RAW_DB_ZONES: Record<
  string,
  { xMin: number; xMax: number; yMin: number; yMax: number }
> = {
  GK: { xMin: 0.3, xMax: 0.7, yMin: 0.0, yMax: 0.15 },
  SW: { xMin: 0.35, xMax: 0.65, yMin: 0.05, yMax: 0.15 },
  RWB: { xMin: 0.75, xMax: 1.0, yMin: 0.0, yMax: 0.4 },
  RB: { xMin: 0.75, xMax: 1.0, yMin: 0.0, yMax: 0.225 },
  RCB: { xMin: 0.5, xMax: 0.75, yMin: 0.0, yMax: 0.2 },
  CB: { xMin: 0.25, xMax: 0.75, yMin: 0.0, yMax: 0.2 },
  LCB: { xMin: 0.25, xMax: 0.5, yMin: 0.0, yMax: 0.2 },
  LB: { xMin: 0.0, xMax: 0.25, yMin: 0.0, yMax: 0.225 },
  LWB: { xMin: 0.0, xMax: 0.25, yMin: 0.0, yMax: 0.4 },
  RDM: { xMin: 0.5, xMax: 0.75, yMin: 0.2, yMax: 0.4 },
  CDM: { xMin: 0.25, xMax: 0.75, yMin: 0.2, yMax: 0.4 },
  LDM: { xMin: 0.25, xMax: 0.5, yMin: 0.2, yMax: 0.4 },
  RM: { xMin: 0.75, xMax: 1.0, yMin: 0.4, yMax: 0.7 },
  RCM: { xMin: 0.5, xMax: 0.75, yMin: 0.4, yMax: 0.6 },
  CM: { xMin: 0.25, xMax: 0.75, yMin: 0.4, yMax: 0.6 },
  LCM: { xMin: 0.25, xMax: 0.5, yMin: 0.4, yMax: 0.6 },
  LM: { xMin: 0.0, xMax: 0.25, yMin: 0.4, yMax: 0.7 },
  RAM: { xMin: 0.5, xMax: 0.75, yMin: 0.55, yMax: 0.75 },
  CAM: { xMin: 0.25, xMax: 0.75, yMin: 0.55, yMax: 0.75 },
  LAM: { xMin: 0.25, xMax: 0.5, yMin: 0.55, yMax: 0.75 },
  RF: { xMin: 0.5, xMax: 0.75, yMin: 0.7, yMax: 0.9 },
  CF: { xMin: 0.25, xMax: 0.75, yMin: 0.7, yMax: 0.9 },
  LF: { xMin: 0.25, xMax: 0.5, yMin: 0.7, yMax: 0.9 },
  RW: { xMin: 0.75, xMax: 1.0, yMin: 0.4, yMax: 1.0 },
  RS: { xMin: 0.5, xMax: 0.75, yMin: 0.85, yMax: 1.0 },
  ST: { xMin: 0.25, xMax: 0.75, yMin: 0.85, yMax: 1.0 },
  LS: { xMin: 0.25, xMax: 0.5, yMin: 0.85, yMax: 1.0 },
  LW: { xMin: 0.0, xMax: 0.25, yMin: 0.4, yMax: 1.0 },
};

function buildPositionZones(): Record<string, RoleZone> {
  const w = DRAG_BOUNDS.right - DRAG_BOUNDS.left;
  const h = DRAG_BOUNDS.bottom - DRAG_BOUNDS.top;
  const zones: Record<string, RoleZone> = {};

  for (const role of Object.keys(RAW_DB_ZONES)) {
    const z = RAW_DB_ZONES[role];
    const left = DRAG_BOUNDS.left + z.xMin * w;
    const right = DRAG_BOUNDS.left + z.xMax * w;
    const top = DRAG_BOUNDS.top + (1 - z.yMax) * h;
    const bottom = DRAG_BOUNDS.top + (1 - z.yMin) * h;
    zones[role] = {
      left,
      right,
      top,
      bottom,
      centerX: (left + right) / 2,
      centerY: (top + bottom) / 2,
    };
  }

  zones.GK.top = DRAG_BOUNDS.gkTop;
  zones.GK.bottom = DRAG_BOUNDS.gkBottom;
  zones.GK.centerY = (DRAG_BOUNDS.gkTop + DRAG_BOUNDS.gkBottom) / 2;

  const swHeight = zones.SW.bottom - zones.SW.top;
  zones.SW.bottom = zones.GK.top;
  zones.SW.top = zones.GK.top - swHeight;
  zones.SW.centerY = (zones.SW.top + zones.SW.bottom) / 2;

  return zones;
}

export const POSITION_ZONES: Record<string, RoleZone> = buildPositionZones();

export function getRoleFromPosition(x: number, y: number): string {
  let matchedRole = "CM";
  let minDistance = Infinity;
  const insideRoles: string[] = [];

  for (const role of Object.keys(POSITION_ZONES)) {
    if (role === "GK") continue;
    const z = POSITION_ZONES[role];
    if (x >= z.left && x <= z.right && y >= z.top && y <= z.bottom) {
      insideRoles.push(role);
    }
  }

  if (insideRoles.length > 0) {
    for (const role of insideRoles) {
      const z = POSITION_ZONES[role];
      const dx = x - z.centerX;
      const dy = y - z.centerY;
      const d = dx * dx + dy * dy;
      if (d < minDistance) {
        minDistance = d;
        matchedRole = role;
      }
    }
  } else {
    for (const role of Object.keys(POSITION_ZONES)) {
      if (role === "GK") continue;
      const z = POSITION_ZONES[role];
      const cx = Math.max(z.left, Math.min(z.right, x));
      const cy = Math.max(z.top, Math.min(z.bottom, y));
      const db = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      const dc =
        (x - z.centerX) * (x - z.centerX) +
        (y - z.centerY) * (y - z.centerY);
      const score = db * 1000 + dc;
      if (score < minDistance) {
        minDistance = score;
        matchedRole = role;
      }
    }
  }

  return matchedRole;
}

// Keep alias for backwards compatibility
export const getTacticalPositionFromCoords = getRoleFromPosition;

export const CUSTOM_FORMATION_ROLE_BUCKETS = [
  {
    key: "DF",
    roles: new Set(["LB", "RB", "LWB", "RWB", "CB", "LCB", "RCB", "SW"]),
  },
  {
    key: "DM",
    roles: new Set(["CDM", "LDM", "RDM"]),
  },
  {
    key: "MF",
    roles: new Set(["CM", "LCM", "RCM", "LM", "RM"]),
  },
  {
    key: "AM",
    roles: new Set(["CAM", "LAM", "RAM"]),
  },
  {
    key: "FW",
    roles: new Set(["ST", "CF", "LF", "RF", "LW", "RW", "LS", "RS"]),
  },
] as const;

export function getFormationSignatureFromSlots(slots: LineupSlot[]): string {
  const counts = CUSTOM_FORMATION_ROLE_BUCKETS.map(() => 0);

  for (const slot of slots) {
    const role = String(slot.position || "").trim().toUpperCase();
    if (!role || role === "GK") continue;
    const idx = CUSTOM_FORMATION_ROLE_BUCKETS.findIndex((b) =>
      b.roles.has(role),
    );
    if (idx !== -1) {
      counts[idx] += 1;
    }
  }

  const signature = counts.filter((n) => n > 0).join("-");
  return signature || "4-3-3";
}

export const ROLE_SORT_PRIORITY: Record<string, number> = {
  ST: 1,
  LS: 2,
  RS: 3,
  CF: 4,
  LF: 5,
  RF: 6,
  LW: 7,
  RW: 8,
  CAM: 9,
  LAM: 10,
  RAM: 11,
  LM: 12,
  LCM: 13,
  CM: 14,
  RCM: 15,
  RM: 16,
  LDM: 17,
  CDM: 18,
  RDM: 19,
  LWB: 20,
  LB: 21,
  LCB: 22,
  CB: 23,
  RCB: 24,
  RB: 25,
  RWB: 26,
  SW: 27,
  GK: 99,
};

const ROLE_MATCH_PREFERENCES: Record<string, string[]> = {
  ST: ["ST", "CF", "LS", "RS"],
  CF: ["CF", "CAM", "ST", "CM"],
  LS: ["LS", "LF", "ST", "LW", "LM"],
  RS: ["RS", "RF", "ST", "RW", "RM"],
  LW: ["LW", "LF", "LM", "LAM", "LS"],
  RW: ["RW", "RF", "RM", "RAM", "RS"],
  LM: ["LM", "LAM", "LW", "LCM", "LWB"],
  RM: ["RM", "RAM", "RW", "RCM", "RWB"],
  LCM: ["LCM", "LM", "LDM", "CM"],
  CM: ["CM", "CAM", "CDM", "LCM", "RCM"],
  RCM: ["RCM", "RM", "RDM", "CM"],
  CDM: ["CDM", "LDM", "RDM", "CM"],
  LDM: ["LDM", "LCM", "CDM", "LM"],
  RDM: ["RDM", "RCM", "CDM", "RM"],
  LAM: ["LAM", "LM", "LW", "CAM", "LCM"],
  CAM: ["CAM", "CM", "CF", "LAM", "RAM"],
  RAM: ["RAM", "RM", "RW", "CAM", "RCM"],
  LB: ["LB", "LWB", "LCB"],
  LCB: ["LCB", "CB", "LB"],
  CB: ["CB", "LCB", "RCB", "SW"],
  RCB: ["RCB", "CB", "RB"],
  RB: ["RB", "RWB", "RCB"],
  LWB: ["LWB", "LB", "LM"],
  RWB: ["RWB", "RB", "RM"],
  LF: ["LF", "LW", "LS", "LAM"],
  RF: ["RF", "RW", "RS", "RAM"],
  SW: ["SW", "CB", "LCB", "RCB"],
  GK: ["GK"],
};

// Map source coordinates (x: 0..100, y: 0..115) into our pitch percentages & clamp to role zone
function mapPresetSlot(
  index: number,
  role: string,
  srcX: number,
  srcY: number,
): LineupSlot {
  if (role === "GK") {
    return {
      id: "gk",
      position: "GK",
      x: 50,
      y: 88.5,
    };
  }

  const w = DRAG_BOUNDS.right - DRAG_BOUNDS.left;
  const h = DRAG_BOUNDS.bottom - DRAG_BOUNDS.top;
  const rawX = DRAG_BOUNDS.left + (srcX / 100) * w;
  const rawY = DRAG_BOUNDS.top + (srcY / 115) * h;

  const zone = POSITION_ZONES[role];
  const x = zone
    ? Math.round(Math.min(zone.right - 0.5, Math.max(zone.left + 0.5, rawX)) * 10) / 10
    : Math.round(Math.min(DRAG_BOUNDS.right, Math.max(DRAG_BOUNDS.left, rawX)) * 10) / 10;
  const y = zone
    ? Math.round(Math.min(zone.bottom - 0.5, Math.max(zone.top + 0.5, rawY)) * 10) / 10
    : Math.round(Math.min(DRAG_BOUNDS.bottom - 0.5, Math.max(DRAG_BOUNDS.top, rawY)) * 10) / 10;

  return {
    id: `slot-${index}`,
    position: role,
    x,
    y,
  };
}

function buildFormation(
  defs: Array<{ role: string; x: number; y: number }>,
): LineupSlot[] {
  return defs.map((d, idx) => mapPresetSlot(idx, d.role, d.x, d.y));
}

// Formations with 11 distinct tactical roles & exact zone-aligned coordinates
export const FORMATIONS: Record<string, LineupSlot[]> = {
  // ===== 3 Back =====
  "3-4-3": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LCB", x: 26, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 74, y: 96 },
    { role: "LM", x: 12, y: 48 },
    { role: "LCM", x: 37, y: 52 },
    { role: "RCM", x: 63, y: 52 },
    { role: "RM", x: 88, y: 48 },
    { role: "LW", x: 16, y: 16 },
    { role: "ST", x: 50, y: 6 },
    { role: "RW", x: 84, y: 16 },
  ]),
  "3-4-1-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LCB", x: 26, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 74, y: 96 },
    { role: "LM", x: 12, y: 50 },
    { role: "LCM", x: 37, y: 55 },
    { role: "RCM", x: 63, y: 55 },
    { role: "RM", x: 88, y: 50 },
    { role: "CAM", x: 50, y: 34 },
    { role: "LS", x: 38, y: 6 },
    { role: "RS", x: 62, y: 6 },
  ]),
  "3-5-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LCB", x: 26, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 74, y: 96 },
    { role: "CDM", x: 50, y: 74 },
    { role: "LM", x: 11, y: 46 },
    { role: "LCM", x: 35, y: 50 },
    { role: "RCM", x: 65, y: 50 },
    { role: "RM", x: 89, y: 46 },
    { role: "LS", x: 38, y: 8 },
    { role: "RS", x: 62, y: 8 },
  ]),
  "3-2-3-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LCB", x: 26, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 74, y: 96 },
    { role: "LDM", x: 36, y: 74 },
    { role: "RDM", x: 64, y: 74 },
    { role: "LM", x: 12, y: 44 },
    { role: "CM", x: 50, y: 52 },
    { role: "RM", x: 88, y: 44 },
    { role: "CF", x: 50, y: 22 },
    { role: "ST", x: 50, y: 5 },
  ]),
  "3-1-4-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LCB", x: 26, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 74, y: 96 },
    { role: "CDM", x: 50, y: 74 },
    { role: "LM", x: 11, y: 44 },
    { role: "LCM", x: 37, y: 52 },
    { role: "RCM", x: 63, y: 52 },
    { role: "RM", x: 89, y: 44 },
    { role: "LS", x: 36, y: 6 },
    { role: "RS", x: 64, y: 6 },
  ]),

  // ===== 4 Back =====
  "4-3-3": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LCM", x: 32, y: 54 },
    { role: "CM", x: 50, y: 58 },
    { role: "RCM", x: 68, y: 54 },
    { role: "LW", x: 14, y: 12 },
    { role: "ST", x: 50, y: 6 },
    { role: "RW", x: 86, y: 12 },
  ]),
  "4-4-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LM", x: 12, y: 44 },
    { role: "LCM", x: 36, y: 52 },
    { role: "RCM", x: 64, y: 52 },
    { role: "RM", x: 88, y: 44 },
    { role: "LS", x: 36, y: 6 },
    { role: "RS", x: 64, y: 6 },
  ]),
  "4-2-3-1": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LDM", x: 35, y: 74 },
    { role: "RDM", x: 65, y: 74 },
    { role: "LM", x: 14, y: 48 },
    { role: "CAM", x: 50, y: 36 },
    { role: "RM", x: 86, y: 48 },
    { role: "ST", x: 50, y: 6 },
  ]),
  "4-1-4-1": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 36, y: 96 },
    { role: "RCB", x: 64, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "CDM", x: 50, y: 74 },
    { role: "LM", x: 11, y: 44 },
    { role: "LCM", x: 36, y: 52 },
    { role: "RCM", x: 64, y: 52 },
    { role: "RM", x: 89, y: 44 },
    { role: "ST", x: 50, y: 8 },
  ]),
  "4-4-1-1": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LM", x: 12, y: 44 },
    { role: "LCM", x: 35, y: 54 },
    { role: "RCM", x: 65, y: 54 },
    { role: "RM", x: 88, y: 44 },
    { role: "CAM", x: 50, y: 34 },
    { role: "ST", x: 50, y: 6 },
  ]),
  "4-3-2-1": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LCM", x: 30, y: 56 },
    { role: "CM", x: 50, y: 58 },
    { role: "RCM", x: 70, y: 56 },
    { role: "LAM", x: 34, y: 34 },
    { role: "RAM", x: 66, y: 34 },
    { role: "ST", x: 50, y: 6 },
  ]),
  "4-3-1-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LCM", x: 32, y: 56 },
    { role: "CM", x: 50, y: 58 },
    { role: "RCM", x: 68, y: 56 },
    { role: "CAM", x: 50, y: 34 },
    { role: "LS", x: 38, y: 6 },
    { role: "RS", x: 62, y: 6 },
  ]),
  "4-2-4": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LCM", x: 35, y: 54 },
    { role: "RCM", x: 65, y: 54 },
    { role: "LW", x: 14, y: 20 },
    { role: "LS", x: 36, y: 6 },
    { role: "RS", x: 64, y: 6 },
    { role: "RW", x: 86, y: 20 },
  ]),
  "4-2-2-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 36, y: 96 },
    { role: "RCB", x: 64, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LDM", x: 36, y: 74 },
    { role: "RDM", x: 64, y: 74 },
    { role: "LAM", x: 30, y: 36 },
    { role: "RAM", x: 70, y: 36 },
    { role: "LS", x: 38, y: 6 },
    { role: "RS", x: 62, y: 6 },
  ]),
  "4-2-1-3": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LDM", x: 35, y: 74 },
    { role: "RDM", x: 65, y: 74 },
    { role: "CAM", x: 50, y: 38 },
    { role: "LW", x: 14, y: 12 },
    { role: "ST", x: 50, y: 6 },
    { role: "RW", x: 86, y: 12 },
  ]),
  "4-1-3-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "CDM", x: 50, y: 74 },
    { role: "LM", x: 14, y: 48 },
    { role: "CM", x: 50, y: 50 },
    { role: "RM", x: 86, y: 48 },
    { role: "LS", x: 38, y: 6 },
    { role: "RS", x: 62, y: 6 },
  ]),
  "4-1-2-3": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "CDM", x: 50, y: 74 },
    { role: "LCM", x: 34, y: 52 },
    { role: "RCM", x: 66, y: 52 },
    { role: "LW", x: 14, y: 12 },
    { role: "ST", x: 50, y: 6 },
    { role: "RW", x: 86, y: 12 },
  ]),
  "4-1-2-1-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 36, y: 96 },
    { role: "RCB", x: 64, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "CDM", x: 50, y: 74 },
    { role: "LCM", x: 34, y: 52 },
    { role: "RCM", x: 66, y: 52 },
    { role: "CAM", x: 50, y: 34 },
    { role: "LS", x: 36, y: 6 },
    { role: "RS", x: 64, y: 6 },
  ]),
  "4-5-1": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LB", x: 10, y: 102 },
    { role: "LCB", x: 34, y: 96 },
    { role: "RCB", x: 66, y: 96 },
    { role: "RB", x: 90, y: 102 },
    { role: "LM", x: 12, y: 44 },
    { role: "LCM", x: 32, y: 54 },
    { role: "CM", x: 50, y: 58 },
    { role: "RCM", x: 68, y: 54 },
    { role: "RM", x: 88, y: 44 },
    { role: "ST", x: 50, y: 6 },
  ]),

  // ===== 5 Back =====
  "5-4-1": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LWB", x: 11, y: 78 },
    { role: "LCB", x: 30, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 70, y: 96 },
    { role: "RWB", x: 89, y: 78 },
    { role: "LM", x: 14, y: 44 },
    { role: "LCM", x: 36, y: 54 },
    { role: "RCM", x: 64, y: 54 },
    { role: "RM", x: 86, y: 44 },
    { role: "ST", x: 50, y: 6 },
  ]),
  "5-3-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LWB", x: 11, y: 78 },
    { role: "LCB", x: 30, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 70, y: 96 },
    { role: "RWB", x: 89, y: 78 },
    { role: "LCM", x: 30, y: 54 },
    { role: "CM", x: 50, y: 56 },
    { role: "RCM", x: 70, y: 54 },
    { role: "LS", x: 38, y: 8 },
    { role: "RS", x: 62, y: 8 },
  ]),
  "5-2-3": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LWB", x: 11, y: 78 },
    { role: "LCB", x: 30, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 70, y: 96 },
    { role: "RWB", x: 89, y: 78 },
    { role: "LCM", x: 36, y: 54 },
    { role: "RCM", x: 64, y: 54 },
    { role: "LW", x: 14, y: 12 },
    { role: "ST", x: 50, y: 6 },
    { role: "RW", x: 86, y: 12 },
  ]),
  "5-2-1-2": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LWB", x: 11, y: 78 },
    { role: "LCB", x: 30, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 70, y: 96 },
    { role: "RWB", x: 89, y: 78 },
    { role: "LCM", x: 36, y: 54 },
    { role: "RCM", x: 64, y: 54 },
    { role: "CAM", x: 50, y: 34 },
    { role: "LS", x: 38, y: 8 },
    { role: "RS", x: 62, y: 8 },
  ]),
  "5-1-2-1-1": buildFormation([
    { role: "GK", x: 50, y: 115 },
    { role: "LWB", x: 11, y: 80 },
    { role: "LCB", x: 30, y: 96 },
    { role: "CB", x: 50, y: 94 },
    { role: "RCB", x: 70, y: 96 },
    { role: "RWB", x: 89, y: 80 },
    { role: "CDM", x: 50, y: 72 },
    { role: "LM", x: 14, y: 44 },
    { role: "RM", x: 86, y: 44 },
    { role: "CAM", x: 50, y: 32 },
    { role: "ST", x: 50, y: 6 },
  ]),
};

export const FORMATION_CATEGORIES = {
  "3 Back": ["3-4-3", "3-4-1-2", "3-5-2", "3-2-3-2", "3-1-4-2"],
  "4 Back": [
    "4-3-3",
    "4-4-2",
    "4-2-3-1",
    "4-1-4-1",
    "4-4-1-1",
    "4-3-2-1",
    "4-3-1-2",
    "4-2-4",
    "4-2-2-2",
    "4-2-1-3",
    "4-1-3-2",
    "4-1-2-3",
    "4-1-2-1-2",
    "4-5-1",
  ],
  "5 Back": ["5-4-1", "5-3-2", "5-2-3", "5-2-1-2", "5-1-2-1-1"],
};

interface LineupState {
  slots: LineupSlot[];
  squad: Player[];
  selectedTeamId: string | null;
  selectedSlotId: string | null;
  formation: string;
  isCustomFormation: boolean;

  setSlots: (slots: LineupSlot[]) => void;
  updateSlot: (slotId: string, player: Player | null) => void;
  moveSlotPosition: (slotId: string, rawX: number, rawY: number) => void;
  setSquad: (players: Player[]) => void;
  setSelectedTeamId: (id: string) => void;
  setSelectedSlotId: (id: string | null) => void;
  setFormation: (formation: string) => void;
  resetLineup: () => void;
  saveLineup: (name: string) => Promise<{ id: string; name: string }>;
  loadLineup: (lineupId: string) => Promise<void>;
}

export const useLineupStore = create<LineupState>((set, get) => ({
  slots: FORMATIONS["4-3-3"].map((s) => ({ ...s })),
  squad: [],
  selectedTeamId: null,
  selectedSlotId: null,
  formation: "4-3-3",
  isCustomFormation: false,

  setSlots: (slots) => set({ slots }),

  updateSlot: (slotId, player) =>
    set((state) => {
      const targetSlot = state.slots.find((s) => s.id === slotId);
      if (!targetSlot) return state;

      if (!player) {
        return {
          slots: state.slots.map((slot) =>
            slot.id === slotId ? { ...slot, player: undefined } : slot,
          ),
        };
      }

      // Prevent duplicate player on pitch
      const slotsWithoutPlayer = state.slots.map((slot) =>
        slot.player && slot.player.id === player.id
          ? { ...slot, player: undefined }
          : slot,
      );

      return {
        slots: slotsWithoutPlayer.map((slot) =>
          slot.id === slotId ? { ...slot, player } : slot,
        ),
        selectedSlotId: null,
      };
    }),

  moveSlotPosition: (slotId, rawX, rawY) =>
    set((state) => {
      const sourceSlot = state.slots.find((s) => s.id === slotId);
      if (!sourceSlot || sourceSlot.position === "GK") return state;

      const x =
        Math.round(
          Math.min(DRAG_BOUNDS.right, Math.max(DRAG_BOUNDS.left, rawX)) * 10,
        ) / 10;
      const y =
        Math.round(
          Math.min(DRAG_BOUNDS.gkTop - 0.5, Math.max(DRAG_BOUNDS.top, rawY)) *
            10,
        ) / 10;

      const finalRole = getRoleFromPosition(x, y);

      // Exact FIFAaddict rule: if another slot already holds finalRole, swap them!
      const occupant = state.slots.find(
        (s) => s.id !== slotId && s.position === finalRole,
      );

      const nextSlots = state.slots.map((slot) => {
        if (slot.id === slotId) {
          return {
            ...slot,
            x,
            y,
            position: finalRole,
          };
        }
        if (occupant && slot.id === occupant.id) {
          return {
            ...slot,
            x: sourceSlot.x,
            y: sourceSlot.y,
            position: sourceSlot.position,
          };
        }
        return slot;
      });

      const signature = getFormationSignatureFromSlots(nextSlots);

      return {
        slots: nextSlots,
        formation: signature,
        isCustomFormation: true,
      };
    }),

  setSquad: (squad) => set({ squad }),

  setSelectedTeamId: (id) => set({ selectedTeamId: id }),

  setSelectedSlotId: (id) => set({ selectedSlotId: id }),

  setFormation: (formation) =>
    set((state) => {
      const template = FORMATIONS[formation];
      if (!template) return state;

      // Preserve assigned players by best role match preference
      const remaining = state.slots
        .filter((s) => Boolean(s.player))
        .map((s) => ({ role: s.position, player: s.player! }));

      const mappedSlots: LineupSlot[] = template.map((target) => {
        const prefs = ROLE_MATCH_PREFERENCES[target.position] || [
          target.position,
        ];
        let bestIdx = -1;
        let bestScore = Infinity;

        remaining.forEach((entry, idx) => {
          const prefIdx = prefs.indexOf(entry.role);
          if (prefIdx !== -1 && prefIdx < bestScore) {
            bestScore = prefIdx;
            bestIdx = idx;
          }
        });

        let assigned: Player | undefined;
        if (bestIdx !== -1) {
          assigned = remaining.splice(bestIdx, 1)[0].player;
        }

        return {
          ...target,
          player: assigned,
        };
      });

      // Place any leftover players into empty non-GK slots
      if (remaining.length > 0) {
        for (const slot of mappedSlots) {
          if (!slot.player && slot.position !== "GK" && remaining.length > 0) {
            slot.player = remaining.shift()!.player;
          }
        }
      }

      return {
        formation,
        isCustomFormation: false,
        slots: mappedSlots,
        selectedSlotId: null,
      };
    }),

  resetLineup: () =>
    set({
      slots: FORMATIONS["4-3-3"].map((s) => ({ ...s })),
      selectedTeamId: null,
      squad: [],
      selectedSlotId: null,
      formation: "4-3-3",
      isCustomFormation: false,
    }),

  saveLineup: async (name: string) => {
    const state = get();
    if (!state.selectedTeamId) throw new Error("No team selected");

    const payload = {
      name,
      teamId: state.selectedTeamId,
      formation: state.formation,
      slots: state.slots,
    };

    const res = await fetch("/api/lineups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Failed to save lineup");
    return await res.json();
  },

  loadLineup: async (id: string) => {
    const res = await fetch(`/api/lineups/${id}`);
    if (!res.ok) {
      throw new Error("Failed to load lineup");
    }

    const { data } = await res.json();
    const dbSlots = Array.isArray(data.slots) ? data.slots : [];

    if (dbSlots.length === 11) {
      const loadedSlots: LineupSlot[] = dbSlots.map(
        (dbSlot: any, index: number) => ({
          id: dbSlot.position === "GK" ? "gk" : `slot-${index}`,
          position: dbSlot.position || "CM",
          x: Number(dbSlot.x) || 50,
          y: Number(dbSlot.y) || 50,
          player: dbSlot.playerId
            ? {
                id: dbSlot.playerId,
                name: dbSlot.playerName || "Unknown",
                image: dbSlot.playerImage || null,
                position: dbSlot.position || "CM",
              }
            : undefined,
        }),
      );

      const sig = data.formation || getFormationSignatureFromSlots(loadedSlots);
      set({
        formation: sig,
        isCustomFormation: !FORMATIONS[sig],
        slots: loadedSlots,
        selectedSlotId: null,
      });
      return;
    }

    const templateSlots = FORMATIONS[data.formation] || FORMATIONS["4-3-3"];
    const loadedSlots = templateSlots.map((tSlot) => {
      const dbSlot = dbSlots.find((s: any) => s.position === tSlot.position);
      return {
        ...tSlot,
        player: dbSlot?.playerId
          ? {
              id: dbSlot.playerId,
              name: dbSlot.playerName || "Unknown",
              image: dbSlot.playerImage || null,
              position: dbSlot.position || tSlot.position,
            }
          : undefined,
      };
    });

    set({
      formation: data.formation || "4-3-3",
      isCustomFormation: !FORMATIONS[data.formation],
      slots: loadedSlots,
      selectedSlotId: null,
    });
  },
}));
