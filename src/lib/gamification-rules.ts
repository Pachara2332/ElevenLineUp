/**
 * Rules and calculations for predictions, budget validations, and gamification ranks.
 */

export interface Score {
    home: number;
    away: number;
}

/**
 * Calculates XP earned from a match prediction.
 * - Exact score match: 25 XP
 * - Correct outcome (Home Win, Away Win, or Draw): 10 XP
 * - Incorrect: 0 XP
 */
export function calculatePredictionPoints(actual: Score, predicted: Score): number {
    if (actual.home === predicted.home && actual.away === predicted.away) {
        return 25;
    }

    const actualDiff = actual.home - actual.away;
    const predDiff = predicted.home - predicted.away;

    const actualOutcome = actualDiff > 0 ? 'home' : actualDiff < 0 ? 'away' : 'draw';
    const predOutcome = predDiff > 0 ? 'home' : predDiff < 0 ? 'away' : 'draw';

    if (actualOutcome === predOutcome) {
        return 10;
    }

    return 0;
}

export interface PlayerPriced {
    price: number;
    [key: string]: any;
}

export interface SquadBudgetResult {
    isValid: boolean;
    totalSpent: number;
    budgetRemaining: number;
}

/**
 * Validates a squad selection against a maximum budget limit.
 */
export function validateSquadBudget(players: PlayerPriced[], maxBudget: number = 100): SquadBudgetResult {
    const totalSpent = players.reduce((sum, p) => sum + (p.price || 0), 0);
    const budgetRemaining = maxBudget - totalSpent;
    return {
        isValid: totalSpent <= maxBudget,
        totalSpent,
        budgetRemaining,
    };
}

/**
 * Derives manager title/badge from cumulative XP.
 */
export function getRankFromXP(xp: number): string {
    if (xp >= 3000) return 'Legendary Manager';
    if (xp >= 1500) return 'Master Tactician';
    if (xp >= 500) return 'Tactical Analyst';
    if (xp >= 100) return 'First Team Squad';
    return 'Academy Prospect';
}
