import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const EXTERNAL_API = process.env.EXTERNAL_API_URL || "http://localhost:8000";

// Position mapping: slot position -> player positions ที่เหมาะสม
const POSITION_MAPPING: Record<string, string[]> = {
  GK: ["Goalkeeper"],
  LB: ["Left-Back", "Left Midfield", "Defensive Midfield"],
  RB: ["Right-Back", "Right Midfield", "Defensive Midfield"],
  CB: ["Centre-Back", "Defensive Midfield"],
  LCB: ["Centre-Back", "Defensive Midfield"],
  RCB: ["Centre-Back", "Defensive Midfield"],
  LWB: ["Left-Back", "Left Midfield", "Left Winger"],
  RWB: ["Right-Back", "Right Midfield", "Right Winger"],
  CDM: ["Defensive Midfield", "Central Midfield"],
  CM: ["Central Midfield", "Defensive Midfield", "Attacking Midfield"],
  CAM: ["Attacking Midfield", "Central Midfield"],
  LM: ["Left Midfield", "Left Winger", "Left-Back"],
  RM: ["Right Midfield", "Right Winger", "Right-Back"],
  LW: ["Left Winger", "Left Midfield", "Centre-Forward", "Second Striker"],
  RW: ["Right Winger", "Right Midfield", "Centre-Forward", "Second Striker"],
  LF: ["Left Winger", "Second Striker", "Centre-Forward"],
  RF: ["Right Winger", "Second Striker", "Centre-Forward"],
  ST: ["Centre-Forward", "Second Striker"],
  CF: ["Centre-Forward", "Second Striker", "Attacking Midfield"],
};

const DEFAULT_SQUAD_FALLBACK = [
  { id: "fb-1", name: "David Raya", position: "Goalkeeper", nationality: "Spain", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-2", name: "William Saliba", position: "Centre-Back", nationality: "France", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-3", name: "Gabriel Magalhaes", position: "Centre-Back", nationality: "Brazil", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-4", name: "Jurrien Timber", position: "Right-Back", nationality: "Netherlands", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-5", name: "Ben White", position: "Right-Back", nationality: "England", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-6", name: "Riccardo Calafiori", position: "Left-Back", nationality: "Italy", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-7", name: "Declan Rice", position: "Defensive Midfield", nationality: "England", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-8", name: "Thomas Partey", position: "Defensive Midfield", nationality: "Ghana", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-9", name: "Martin Odegaard", position: "Attacking Midfield", nationality: "Norway", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-10", name: "Mikel Merino", position: "Central Midfield", nationality: "Spain", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-11", name: "Bukayo Saka", position: "Right Winger", nationality: "England", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-12", name: "Gabriel Martinelli", position: "Left Winger", nationality: "Brazil", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-13", name: "Kai Havertz", position: "Centre-Forward", nationality: "Germany", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-14", name: "Leandro Trossard", position: "Left Winger", nationality: "Belgium", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-15", name: "Gabriel Jesus", position: "Centre-Forward", nationality: "Brazil", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-16", name: "Erling Haaland", position: "Centre-Forward", nationality: "Norway", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-17", name: "Kevin De Bruyne", position: "Attacking Midfield", nationality: "Belgium", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-18", name: "Rodri", position: "Defensive Midfield", nationality: "Spain", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-19", name: "Mohamed Salah", position: "Right Winger", nationality: "Egypt", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-20", name: "Virgil van Dijk", position: "Centre-Back", nationality: "Netherlands", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-21", name: "Alisson Becker", position: "Goalkeeper", nationality: "Brazil", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
  { id: "fb-22", name: "Cole Palmer", position: "Attacking Midfield", nationality: "England", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150" },
];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> },
) {
  try {
    const { teamId } = await params;
    const { searchParams } = new URL(request.url);
    const position = searchParams.get("position")?.toUpperCase() || "";
    const limit = parseInt(searchParams.get("limit") || "0", 10);

    const search = searchParams.get("search") || "";
    const nationality = searchParams.get("nationality") || "";
    const birthYearFrom = searchParams.get("birth_year_from") || "";
    const birthYearTo = searchParams.get("birth_year_to") || "";
    const minHeight = searchParams.get("min_height") || "";
    const maxHeight = searchParams.get("max_height") || "";
    const foot = searchParams.get("foot") || "";
    const season = searchParams.get("season") || "";
    const currentOnly = searchParams.get("current_only") || "";

    let rawPlayers: any[] = [];
    let fetchSucceeded = false;

    // 1. Try external scraper API if available
    try {
      const apiUrl = new URL(`${EXTERNAL_API}/api/teams/${teamId}/players`);
      if (position) apiUrl.searchParams.set("position", position);
      if (search) apiUrl.searchParams.set("search", search);
      if (nationality) apiUrl.searchParams.set("nationality", nationality);
      if (birthYearFrom) apiUrl.searchParams.set("birth_year_from", birthYearFrom);
      if (birthYearTo) apiUrl.searchParams.set("birth_year_to", birthYearTo);
      if (minHeight) apiUrl.searchParams.set("min_height", minHeight);
      if (maxHeight) apiUrl.searchParams.set("max_height", maxHeight);
      if (foot) apiUrl.searchParams.set("foot", foot);
      if (season) apiUrl.searchParams.set("season", season);
      if (currentOnly) apiUrl.searchParams.set("current_only", currentOnly);
      apiUrl.searchParams.set("limit", "500");

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout

      const res = await fetch(apiUrl.toString(), { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.players) && json.players.length > 0) {
          rawPlayers = json.players;
          fetchSucceeded = true;
        }
      }
    } catch {
      // External API offline or aborted
    }

    // 2. Fallback to Prisma DB team players
    if (!fetchSucceeded || rawPlayers.length === 0) {
      try {
        const dbTeam = await prisma.team.findUnique({
          where: { teamId },
        });

        if (dbTeam?.players) {
          const parsed = typeof dbTeam.players === 'string' ? JSON.parse(dbTeam.players) : dbTeam.players;
          if (Array.isArray(parsed) && parsed.length > 0) {
            rawPlayers = parsed;
            fetchSucceeded = true;
          }
        }
      } catch {
        // Prisma lookup failed or table empty
      }
    }

    // 3. Fallback to rich curated squad
    if (!fetchSucceeded || rawPlayers.length === 0) {
      rawPlayers = DEFAULT_SQUAD_FALLBACK;
    }

    // Transform to frontend format
    let players = rawPlayers.map((p: any) => ({
      id: p.player_id || p.id,
      name: p.player_name || p.name,
      image: p.player_image_url || p.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.player_name || p.name || 'Player')}&background=064e3b&color=34d399`,
      position: p.position || p.main_position || "Midfield",
      nationality: p.citizenship || p.nationality || "",
      dateOfBirth: p.date_of_birth || p.dateOfBirth || "",
      height: p.height || "",
      foot: p.foot || "",
    }));

    // Filter by position
    if (position && POSITION_MAPPING[position]) {
      const validPositions = POSITION_MAPPING[position];
      const matched = players.filter((p: any) =>
        validPositions.some((pos) =>
          p.position?.toLowerCase().includes(pos.toLowerCase()),
        ),
      );
      if (matched.length > 0) {
        players = matched;
      }
    }

    if (search) {
      players = players.filter((p: any) =>
        p.name.toLowerCase().includes(search.toLowerCase()),
      );
    }

    // Apply limit
    if (limit > 0) {
      players = players.slice(0, limit);
    }

    return NextResponse.json({
      team_id: teamId,
      position: position || "ALL",
      total: players.length,
      data: players,
    });
  } catch (error) {
    console.error("[API] Error fetching players:", error);
    return NextResponse.json(
      { error: "Failed to fetch players" },
      { status: 500 },
    );
  }
}
