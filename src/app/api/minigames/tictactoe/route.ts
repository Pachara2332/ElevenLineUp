import { NextResponse } from "next/server";

interface CellCriteria {
  row: number;
  col: number;
  validNames: string[];
}

const GRID_SOLUTIONS: CellCriteria[] = [
  // Man Utd x France
  {
    row: 0,
    col: 0,
    validNames: [
      "paul pogba", "pogba", "eric cantona", "cantona", "anthony martial", "martial",
      "raphael varane", "varane", "patrice evra", "evra", "laurent blanc", "blanc",
      "louis saha", "saha", "fabien barthez", "barthez", "morgan schneiderlin"
    ],
  },
  // Man Utd x Arsenal
  {
    row: 0,
    col: 1,
    validNames: [
      "robin van persie", "van persie", "alexis sanchez", "sanchez", "danny welbeck", "welbeck",
      "mikael silvestre", "silvestre", "henrikh mkhitaryan", "mkhitaryan"
    ],
  },
  // Man Utd x Spain
  {
    row: 0,
    col: 2,
    validNames: [
      "david de gea", "de gea", "juan mata", "mata", "ander herrera", "herrera",
      "gerard pique", "pique", "sergio reguilon", "victor valdes"
    ],
  },
  // Brazil x France (Ligue 1 / French Clubs)
  {
    row: 1,
    col: 0,
    validNames: [
      "neymar", "neymar jr", "ronaldinho", "thiago silva", "marquinhos", "juninho",
      "lucas moura", "sonny anderson", "rai", "dani alves"
    ],
  },
  // Brazil x Arsenal
  {
    row: 1,
    col: 1,
    validNames: [
      "gabriel jesus", "jesus", "gabriel martinelli", "martinelli", "gabriel magalhaes",
      "edu gaspar", "gilberto silva", "david luiz", "willian", "andre santos"
    ],
  },
  // Brazil x Spain (La Liga)
  {
    row: 1,
    col: 2,
    validNames: [
      "ronaldo nazario", "ronaldo", "ronaldinho", "vinicius jr", "vinicius", "rodrygo",
      "marcelo", "dani alves", "casemiro", "roberto carlos", "rivaldo", "eder militao",
      "neymar", "raphinha", "romario", "kaka"
    ],
  },
  // Real Madrid x France
  {
    row: 2,
    col: 0,
    validNames: [
      "zinedine zidane", "zidane", "karim benzema", "benzema", "kylian mbappe", "mbappe",
      "eduardo camavinga", "camavinga", "aurelien tchouameni", "tchouameni", "raphael varane",
      "nicolas anelka", "claude makelele", "ferland mendy"
    ],
  },
  // Real Madrid x Arsenal
  {
    row: 2,
    col: 1,
    validNames: [
      "mesut ozil", "ozil", "martin odegaard", "odegaard", "dani ceballos", "ceballos",
      "nicolas anelka", "emmanuel adebayor", "julio baptista", "lassana diarra", "davor suker"
    ],
  },
  // Real Madrid x Spain
  {
    row: 2,
    col: 2,
    validNames: [
      "sergio ramos", "ramos", "iker casillas", "casillas", "raul", "dani carvajal", "carvajal",
      "fernando hierro", "guti", "alvaro morata", "marco asensio", "nacho", "lucas vazquez",
      "xabi alonso", "isco", "joselu"
    ],
  },
];

export async function GET() {
  const game = {
    id: "immaculate-grid-daily",
    date: new Date().toISOString(),
    rows: [
      { type: "TEAM", label: "Man Utd", value: "Manchester United" },
      { type: "NATION", label: "Brazil", value: "Brazil" },
      { type: "TEAM", label: "Real Madrid", value: "Real Madrid" },
    ],
    cols: [
      { type: "NATION", label: "France", value: "France" },
      { type: "TEAM", label: "Arsenal", value: "Arsenal" },
      { type: "NATION", label: "Spain", value: "Spain" },
    ],
  };

  return NextResponse.json({
    data: game,
  });
}

export async function POST(req: Request) {
  try {
    const { row, col, playerName, playerId } = await req.json();
    const candidate = playerName || playerId;

    if (row === undefined || col === undefined || !candidate) {
      return NextResponse.json({ error: "Missing row, col, or player" }, { status: 400 });
    }

    const cellSolution = GRID_SOLUTIONS.find(
      (s) => s.row === Number(row) && s.col === Number(col)
    );

    if (!cellSolution) {
      return NextResponse.json({ correct: false, message: "Invalid grid coordinates" });
    }

    const cleanInput = String(candidate).toLowerCase().trim();
    const isMatch = cellSolution.validNames.some(
      (valid) => cleanInput.includes(valid) || valid.includes(cleanInput)
    );

    if (isMatch) {
      return NextResponse.json({
        correct: true,
        player: candidate,
        xpEarned: 15,
      });
    }

    return NextResponse.json({
      correct: false,
      message: `${candidate} did not meet both intersecting criteria.`,
    });
  } catch (error) {
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
