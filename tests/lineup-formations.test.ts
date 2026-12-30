import test from 'node:test';
import assert from 'node:assert';
import { FORMATIONS } from '../src/features/lineup/stores/useLineupStore.ts';

test('FORMATIONS - all formations must have exactly 11 slots', () => {
    const formationNames = Object.keys(FORMATIONS);
    assert.ok(formationNames.length > 10, 'Should have multiple tactical formations');

    for (const name of formationNames) {
        const slots = FORMATIONS[name];
        assert.strictEqual(
            slots.length,
            11,
            `Formation ${name} must have exactly 11 slots, got ${slots.length}`
        );
    }
});

test('FORMATIONS - each formation has exactly one goalkeeper at y >= 80', () => {
    for (const [name, slots] of Object.entries(FORMATIONS)) {
        const gks = slots.filter(s => s.position === 'GK');
        assert.strictEqual(gks.length, 1, `Formation ${name} must have exactly 1 GK`);
        assert.ok(gks[0].y >= 80, `GK in ${name} must be near the baseline (y >= 80)`);
    }
});

test('FORMATIONS - all pitch coordinates are within 0-100 bounds', () => {
    for (const [name, slots] of Object.entries(FORMATIONS)) {
        for (const slot of slots) {
            assert.ok(
                slot.x >= 0 && slot.x <= 100,
                `Slot ${slot.id} in ${name} x coordinate out of bounds: ${slot.x}`
            );
            assert.ok(
                slot.y >= 0 && slot.y <= 100,
                `Slot ${slot.id} in ${name} y coordinate out of bounds: ${slot.y}`
            );
        }
    }
});

test('FORMATIONS - standard 4-3-3 has balanced layout', () => {
    const f433 = FORMATIONS['4-3-3'];
    assert.ok(f433, '4-3-3 must exist');
    const positions = f433.map(s => s.position);
    assert.ok(positions.includes('GK'));
    assert.ok(positions.includes('LB') && positions.includes('RB'));
    assert.ok(positions.includes('ST'));
});
