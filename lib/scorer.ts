import { cars, Car, FuelType, UseCase } from "./cars";

export interface UserPreferences {
  budget: number; // max price in lakhs
  fuelType: FuelType | "any";
  useCase: UseCase;
  seating: number; // min seats needed
  priority: "safety" | "mileage" | "features" | "value";
  transmission: "manual" | "automatic" | "any";
}

export interface ScoredCar {
  car: Car;
  score: number;
  matchReasons: string[];
  warnings: string[];
}

export function recommendCars(prefs: UserPreferences): ScoredCar[] {
  const results: ScoredCar[] = [];

  for (const car of cars) {
    // Hard filters
    if (car.price > prefs.budget) continue;
    if (prefs.fuelType !== "any" && car.fuelType !== prefs.fuelType) continue;
    if (car.seating < prefs.seating) continue;

    let score = 0;
    const matchReasons: string[] = [];
    const warnings: string[] = [];

    // Use case match (0-30 pts)
    if (car.useCases.includes(prefs.useCase)) {
      score += 30;
      matchReasons.push(`Great for ${prefs.useCase} use`);
    } else {
      score += 10;
    }

    // Priority scoring (0-30 pts)
    if (prefs.priority === "safety") {
      score += car.safetyRating * 6; // max 30
      if (car.safetyRating >= 4) matchReasons.push(`${car.safetyRating}/5 safety rating`);
      if (car.safetyRating < 3) warnings.push("Below-average safety rating");
    } else if (prefs.priority === "mileage") {
      const mileageScore = car.fuelType === "electric"
        ? Math.min(30, (car.mileage / 500) * 30)
        : Math.min(30, (car.mileage / 30) * 30);
      score += mileageScore;
      if (car.fuelType === "electric") matchReasons.push(`${car.mileage}km range`);
      else if (car.mileage >= 20) matchReasons.push(`${car.mileage} kmpl mileage`);
    } else if (prefs.priority === "features") {
      score += Math.min(30, car.features.length * 5);
      if (car.features.length >= 4) matchReasons.push("Feature-packed");
    } else if (prefs.priority === "value") {
      // Value = safety + mileage relative to price
      const valueScore = ((car.safetyRating / 5) * 15) + (car.maintenanceCost === "low" ? 15 : car.maintenanceCost === "medium" ? 8 : 0);
      score += valueScore;
      if (car.maintenanceCost === "low") matchReasons.push("Low maintenance cost");
    }

    // Budget headroom bonus (0-20 pts) — reward cars well within budget
    const budgetUsed = car.price / prefs.budget;
    if (budgetUsed <= 0.7) score += 20;
    else if (budgetUsed <= 0.85) score += 12;
    else if (budgetUsed <= 0.95) score += 5;

    // Seating bonus
    if (prefs.seating >= 7 && car.seating >= 7) {
      score += 10;
      matchReasons.push("7-seater");
    }

    // Fuel type bonus
    if (prefs.fuelType !== "any") {
      if (car.fuelType === "electric") matchReasons.push("Zero fuel cost");
      else if (car.fuelType === "cng") matchReasons.push("CNG — very low running cost");
    }

    // Warnings
    if (car.safetyRating < 3 && prefs.priority !== "mileage") {
      warnings.push("Low safety rating");
    }
    if (car.maintenanceCost === "high") warnings.push("High maintenance cost");

    results.push({ car, score, matchReasons, warnings });
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}
