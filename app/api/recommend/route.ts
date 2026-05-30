import { NextRequest, NextResponse } from "next/server";
import { recommendCars, UserPreferences } from "@/lib/scorer";

export async function POST(req: NextRequest) {
  try {
    const prefs: UserPreferences = await req.json();

    if (!prefs.budget || !prefs.useCase || !prefs.priority) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const results = recommendCars(prefs);

    if (results.length === 0) {
      return NextResponse.json({
        results: [],
        message: "No cars found matching your criteria. Try increasing your budget or changing fuel preference.",
      });
    }

    return NextResponse.json({ results, message: null });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
