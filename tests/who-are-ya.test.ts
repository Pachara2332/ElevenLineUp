import test from 'node:test';
import assert from 'node:assert';

interface PlayerAttributeComparison {
    guessed: string | number;
    target: string | number;
    isMatch: boolean;
    direction?: 'higher' | 'lower' | 'match';
}

function compareAttributes(guessed: string | number, target: string | number): PlayerAttributeComparison {
    if (typeof guessed === 'number' && typeof target === 'number') {
        return {
            guessed,
            target,
            isMatch: guessed === target,
            direction: guessed === target ? 'match' : guessed < target ? 'higher' : 'lower',
        };
    }
    return {
        guessed,
        target,
        isMatch: String(guessed).toLowerCase().trim() === String(target).toLowerCase().trim(),
    };
}

test('compareAttributes - numbers provide higher/lower clue', () => {
    const ageResult = compareAttributes(24, 26);
    assert.strictEqual(ageResult.isMatch, false);
    assert.strictEqual(ageResult.direction, 'higher');

    const olderResult = compareAttributes(30, 26);
    assert.strictEqual(olderResult.isMatch, false);
    assert.strictEqual(olderResult.direction, 'lower');

    const exactResult = compareAttributes(26, 26);
    assert.strictEqual(exactResult.isMatch, true);
    assert.strictEqual(exactResult.direction, 'match');
});

test('compareAttributes - string matching is case and whitespace insensitive', () => {
    const nationalityMatch = compareAttributes('France ', 'france');
    assert.strictEqual(nationalityMatch.isMatch, true);

    const clubMismatch = compareAttributes('Arsenal', 'Chelsea');
    assert.strictEqual(clubMismatch.isMatch, false);
});
