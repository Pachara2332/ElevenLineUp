import { NextResponse } from "next/server";

interface MysteryPlayer {
  id: string;
  name: string;
  aliases: string[];
  teamName: string;
  image_url: string;
  hints: {
    nationality: string;
    position: string;
    club: string;
    age: number;
  };
}

const PLAYERS_POOL: MysteryPlayer[] = [
  {
    id: "way-haaland",
    name: "Erling Haaland",
    aliases: ["haaland", "erling haaland", "erling"],
    teamName: "Manchester City",
    image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Erling_Haaland_2023_%28cropped-v2%29.jpg/600px-Erling_Haaland_2023_%28cropped-v2%29.jpg",
    hints: {
      nationality: "Norway",
      position: "ST",
      club: "Manchester City",
      age: 24,
    },
  },
  {
    id: "way-salah",
    name: "Mohamed Salah",
    aliases: ["salah", "mo salah", "mohamed salah"],
    teamName: "Liverpool",
    image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Mohamed_Salah_2018.jpg/600px-Mohamed_Salah_2018.jpg",
    hints: {
      nationality: "Egypt",
      position: "RW",
      club: "Liverpool",
      age: 32,
    },
  },
  {
    id: "way-saka",
    name: "Bukayo Saka",
    aliases: ["saka", "bukayo saka", "starboy"],
    teamName: "Arsenal",
    image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Bukayo_Saka_2022.jpg/600px-Bukayo_Saka_2022.jpg",
    hints: {
      nationality: "England",
      position: "RW",
      club: "Arsenal",
      age: 23,
    },
  },
  {
    id: "way-palmer",
    name: "Cole Palmer",
    aliases: ["palmer", "cole palmer", "cold palmer"],
    teamName: "Chelsea",
    image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Cole_Palmer_2024.jpg/600px-Cole_Palmer_2024.jpg",
    hints: {
      nationality: "England",
      position: "CAM",
      club: "Chelsea",
      age: 22,
    },
  },
  {
    id: "way-debruyne",
    name: "Kevin De Bruyne",
    aliases: ["de bruyne", "kevin de bruyne", "kdb"],
    teamName: "Manchester City",
    image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Kevin_De_Bruyne_201807091.jpg/600px-Kevin_De_Bruyne_201807091.jpg",
    hints: {
      nationality: "Belgium",
      position: "CM",
      club: "Manchester City",
      age: 33,
    },
  },
];

function getDailyPlayer(): MysteryPlayer {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      1000 /
      60 /
      60 /
      24
  );
  return PLAYERS_POOL[dayOfYear % PLAYERS_POOL.length];
}

export async function GET() {
  const player = getDailyPlayer();

  return NextResponse.json({
    data: {
      id: player.id,
      playerName: player.name,
      teamName: player.teamName,
      image_url: player.image_url,
      blurredImage: player.image_url, // Support both keys
      hints: player.hints,
    },
  });
}

export async function POST(req: Request) {
  try {
    const { guess, gameId } = await req.json();

    if (!guess) {
      return NextResponse.json({ error: "Guess is required" }, { status: 400 });
    }

    const player = PLAYERS_POOL.find((p) => p.id === gameId) || getDailyPlayer();
    const guessLower = String(guess).toLowerCase().trim();

    const isCorrect = player.aliases.some((alias) =>
      guessLower.includes(alias) || alias.includes(guessLower)
    );

    if (isCorrect) {
      return NextResponse.json({
        correct: true,
        real_name: player.name,
        playerName: player.name,
        image_url: player.image_url,
        blurredImage: player.image_url,
        xpEarned: 35,
      });
    }

    return NextResponse.json({
      correct: false,
      playerName: player.name,
      image_url: player.image_url,
    });
  } catch (error) {
    return NextResponse.json({ error: "Validation failed" }, { status: 500 });
  }
}
