import { NextResponse } from "next/server";

const MISSING_PLAYERS: Record<number, { name: string; aliases: string[] }> = {
  3: {
    name: "Sergio Ramos",
    aliases: ["sergio ramos", "ramos", "sr4"],
  },
  5: {
    name: "Casemiro",
    aliases: ["casemiro", "carlos henrique casimiro"],
  },
  9: {
    name: "Karim Benzema",
    aliases: ["karim benzema", "benzema", "kb9"],
  },
};

export async function GET() {
  const game = {
    id: "missing-xi-ucl-2017",
    team: {
      name: "Real Madrid",
      logo: "https://upload.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/1200px-Real_Madrid_CF.svg.png",
    },
    season: "2016/17 UEFA Champions League Final",
    formation: "4-3-3",
    lineup: [
      { name: "Keylor Navas", position: "GK", x: 50, y: 88, is_masked: false },
      { name: "Dani Carvajal", position: "RB", x: 88, y: 70, is_masked: false },
      { name: "Raphaël Varane", position: "CB", x: 65, y: 75, is_masked: false },
      { name: "Sergio Ramos", position: "CB", x: 35, y: 75, is_masked: true }, // Slot 3
      { name: "Marcelo", position: "LB", x: 12, y: 70, is_masked: false },
      { name: "Casemiro", position: "CDM", x: 50, y: 58, is_masked: true }, // Slot 5
      { name: "Luka Modrić", position: "CM", x: 70, y: 50, is_masked: false },
      { name: "Toni Kroos", position: "CM", x: 30, y: 50, is_masked: false },
      { name: "Isco", position: "CAM", x: 50, y: 36, is_masked: false },
      { name: "Karim Benzema", position: "ST", x: 50, y: 16, is_masked: true }, // Slot 9
      { name: "Cristiano Ronaldo", position: "LW", x: 22, y: 22, is_masked: false },
    ],
  };

  return NextResponse.json({
    data: game,
  });
}

export async function POST(req: Request) {
  try {
    const { guess, slotIndex } = await req.json();

    if (!guess) {
      return NextResponse.json({ error: "Guess is required" }, { status: 400 });
    }

    const guessLower = String(guess).toLowerCase().trim();

    // Check specific slot if passed
    if (slotIndex !== undefined && MISSING_PLAYERS[Number(slotIndex)]) {
      const target = MISSING_PLAYERS[Number(slotIndex)];
      const match = target.aliases.some((alias) =>
        guessLower.includes(alias) || alias.includes(guessLower)
      );

      if (match) {
        return NextResponse.json({
          correct: true,
          real_name: target.name,
          slotIndex: Number(slotIndex),
          xpEarned: 25,
        });
      }
      return NextResponse.json({ correct: false, message: "Incorrect player for this slot." });
    }

    // Fallback: check across all missing players
    for (const [idx, target] of Object.entries(MISSING_PLAYERS)) {
      const match = target.aliases.some((alias) =>
        guessLower.includes(alias) || alias.includes(guessLower)
      );
      if (match) {
        return NextResponse.json({
          correct: true,
          real_name: target.name,
          slotIndex: Number(idx),
          xpEarned: 25,
        });
      }
    }

    return NextResponse.json({ correct: false, message: "Player does not match this historic XI." });
  } catch (error) {
    return NextResponse.json({ error: "Validation failed" }, { status: 500 });
  }
}
