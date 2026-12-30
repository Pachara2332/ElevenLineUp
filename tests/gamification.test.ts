import test from 'node:test';
import assert from 'node:assert';
import { calculatePredictionPoints, validateSquadBudget, getRankFromXP } from '../src/lib/gamification-rules.ts';

test('calculatePredictionPoints - exact score awards 25 XP', () => {
    const points = calculatePredictionPoints(
        { home: 2, away: 1 },
        { home: 2, away: 1 }
    );
    assert.strictEqual(points, 25);
});

test('calculatePredictionPoints - correct outcome (home win) awards 10 XP', () => {
    const points = calculatePredictionPoints(
        { home: 3, away: 1 },
        { home: 1, away: 0 }
    );
    assert.strictEqual(points, 10);
});

test('calculatePredictionPoints - correct outcome (draw) awards 10 XP', () => {
    const points = calculatePredictionPoints(
        { home: 1, away: 1 },
        { home: 0, away: 0 }
    );
    assert.strictEqual(points, 10);
});

test('calculatePredictionPoints - wrong outcome awards 0 XP', () => {
    const points = calculatePredictionPoints(
        { home: 1, away: 2 },
        { home: 2, away: 0 }
    );
    assert.strictEqual(points, 0);
});

test('validateSquadBudget - accepts squad within 100M budget', () => {
    const players = [
        { price: 10 }, { price: 8 }, { price: 7 }, { price: 9 },
        { price: 12 }, { price: 8 }, { price: 10 }, { price: 6 },
        { price: 8 }, { price: 9 }, { price: 11 }
    ]; // Total = 98M
    const result = validateSquadBudget(players, 100);
    assert.strictEqual(result.isValid, true);
    assert.strictEqual(result.totalSpent, 98);
    assert.strictEqual(result.budgetRemaining, 2);
});

test('validateSquadBudget - rejects squad exceeding budget', () => {
    const players = [
        { price: 15 }, { price: 12 }, { price: 10 }, { price: 10 },
        { price: 12 }, { price: 10 }, { price: 10 }, { price: 8 },
        { price: 9 }, { price: 9 }, { price: 12 }
    ]; // Total = 117M
    const result = validateSquadBudget(players, 100);
    assert.strictEqual(result.isValid, false);
    assert.strictEqual(result.totalSpent, 117);
    assert.strictEqual(result.budgetRemaining, -17);
});

test('getRankFromXP - returns correct badge level', () => {
    assert.strictEqual(getRankFromXP(0), 'Academy Prospect');
    assert.strictEqual(getRankFromXP(150), 'First Team Squad');
    assert.strictEqual(getRankFromXP(600), 'Tactical Analyst');
    assert.strictEqual(getRankFromXP(1500), 'Master Tactician');
    assert.strictEqual(getRankFromXP(3500), 'Legendary Manager');
});
