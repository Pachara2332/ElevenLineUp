import { NextResponse } from "next/server";

const EXTERNAL_API = process.env.EXTERNAL_API_URL || "http://localhost:8000";

const FALLBACK_PLAYERS = [
  // Man Utd / Arsenal / Real Madrid / France / Brazil / Spain stars
  { name: "Paul Pogba", team: "France", position: "CM", image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Paul_Pogba_2018.jpg/220px-Paul_Pogba_2018.jpg" },
  { name: "Eric Cantona", team: "Manchester United", position: "CF", image_url: "" },
  { name: "Anthony Martial", team: "France", position: "CF", image_url: "" },
  { name: "Raphaël Varane", team: "France", position: "CB", image_url: "" },
  { name: "Patrice Evra", team: "Manchester United", position: "LB", image_url: "" },
  { name: "Robin van Persie", team: "Manchester United", position: "ST", image_url: "" },
  { name: "Alexis Sánchez", team: "Arsenal", position: "LW", image_url: "" },
  { name: "Danny Welbeck", team: "Arsenal", position: "CF", image_url: "" },
  { name: "David de Gea", team: "Manchester United", position: "GK", image_url: "" },
  { name: "Juan Mata", team: "Manchester United", position: "CAM", image_url: "" },
  { name: "Ander Herrera", team: "Spain", position: "CM", image_url: "" },
  { name: "Neymar Jr", team: "Brazil", position: "LW", image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Bra-Cos_%281%29_%28cropped%29.jpg/220px-Bra-Cos_%281%29_%28cropped%29.jpg" },
  { name: "Ronaldinho", team: "Brazil", position: "CAM", image_url: "" },
  { name: "Thiago Silva", team: "Brazil", position: "CB", image_url: "" },
  { name: "Marquinhos", team: "Brazil", position: "CB", image_url: "" },
  { name: "Gabriel Jesus", team: "Arsenal", position: "ST", image_url: "" },
  { name: "Gabriel Martinelli", team: "Arsenal", position: "LW", image_url: "" },
  { name: "Gabriel Magalhães", team: "Arsenal", position: "CB", image_url: "" },
  { name: "Gilberto Silva", team: "Arsenal", position: "CDM", image_url: "" },
  { name: "David Luiz", team: "Brazil", position: "CB", image_url: "" },
  { name: "Vinicius Jr", team: "Real Madrid", position: "LW", image_url: "" },
  { name: "Rodrygo", team: "Real Madrid", position: "RW", image_url: "" },
  { name: "Marcelo", team: "Real Madrid", position: "LB", image_url: "" },
  { name: "Casemiro", team: "Manchester United", position: "CDM", image_url: "" },
  { name: "Roberto Carlos", team: "Real Madrid", position: "LB", image_url: "" },
  { name: "Zinedine Zidane", team: "France", position: "CAM", image_url: "" },
  { name: "Karim Benzema", team: "Real Madrid", position: "ST", image_url: "" },
  { name: "Kylian Mbappé", team: "Real Madrid", position: "ST", image_url: "" },
  { name: "Eduardo Camavinga", team: "Real Madrid", position: "CM", image_url: "" },
  { name: "Aurélien Tchouaméni", team: "Real Madrid", position: "CDM", image_url: "" },
  { name: "Mesut Özil", team: "Arsenal", position: "CAM", image_url: "" },
  { name: "Martin Ødegaard", team: "Arsenal", position: "CAM", image_url: "" },
  { name: "Dani Ceballos", team: "Real Madrid", position: "CM", image_url: "" },
  { name: "Sergio Ramos", team: "Spain", position: "CB", image_url: "" },
  { name: "Iker Casillas", team: "Real Madrid", position: "GK", image_url: "" },
  { name: "Raúl", team: "Real Madrid", position: "ST", image_url: "" },
  { name: "Dani Carvajal", team: "Real Madrid", position: "RB", image_url: "" },
  { name: "Erling Haaland", team: "Manchester City", position: "ST", image_url: "" },
  { name: "Mohamed Salah", team: "Liverpool", position: "RW", image_url: "" },
  { name: "Bukayo Saka", team: "Arsenal", position: "RW", image_url: "" },
  { name: "Cole Palmer", team: "Chelsea", position: "CAM", image_url: "" },
  { name: "Marcus Rashford", team: "Manchester United", position: "LW", image_url: "" },
  { name: "Kevin De Bruyne", team: "Manchester City", position: "CM", image_url: "" },
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");

  if (!query || query.length < 2) {
    return NextResponse.json({ data: [] });
  }

  const queryClean = query.toLowerCase().trim();

  try {
    const params = new URLSearchParams();
    params.set("name", query);
    params.set("limit", "20");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2s timeout

    const res = await fetch(
      `${EXTERNAL_API}/api/players/search?${params.toString()}`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      const results =
        json.players?.map((p: any) => ({
          name: p.player_name,
          team: p.current_club_name,
          position: p.main_position,
          image_url: p.player_image_url,
          id: p.player_id,
        })) || [];

      if (results.length > 0) {
        return NextResponse.json({ data: results });
      }
    }
  } catch (error) {
    // Fallback to local curated players list
  }

  // Filter curated fallback list
  const fallbackMatches = FALLBACK_PLAYERS.filter((p) =>
    p.name.toLowerCase().includes(queryClean) ||
    p.team.toLowerCase().includes(queryClean)
  ).map((p, idx) => ({
    id: `fb-${idx}-${p.name.toLowerCase().replace(/\s+/g, "_")}`,
    name: p.name,
    team: p.team,
    position: p.position,
    image_url: p.image_url || undefined,
  }));

  return NextResponse.json({ data: fallbackMatches });
}
