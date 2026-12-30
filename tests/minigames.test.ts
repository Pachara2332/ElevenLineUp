import test from 'node:test';
import assert from 'node:assert';
import { checkQuizAnswer } from '../src/lib/quiz-validator.ts';

test('checkQuizAnswer - exact match case-insensitive', () => {
    assert.strictEqual(checkQuizAnswer('Kylian Mbappé', 'kylian mbappé'), true);
    assert.strictEqual(checkQuizAnswer('Erling Haaland', 'ERLING HAALAND'), true);
});

test('checkQuizAnswer - accent stripping match', () => {
    assert.strictEqual(checkQuizAnswer('Kylian Mbappé', 'mbappe'), true);
    assert.strictEqual(checkQuizAnswer('Luka Modrić', 'modric'), true);
    assert.strictEqual(checkQuizAnswer('Rúben Dias', 'ruben dias'), true);
});

test('checkQuizAnswer - surname only match', () => {
    assert.strictEqual(checkQuizAnswer('Kevin De Bruyne', 'de bruyne'), true);
    assert.strictEqual(checkQuizAnswer('Mohamed Salah', 'salah'), true);
    assert.strictEqual(checkQuizAnswer('Bukayo Saka', 'saka'), true);
});

test('checkQuizAnswer - rejects incorrect answers', () => {
    assert.strictEqual(checkQuizAnswer('Kylian Mbappé', 'neymar'), false);
    assert.strictEqual(checkQuizAnswer('Erling Haaland', 'messi'), false);
    assert.strictEqual(checkQuizAnswer('Kevin De Bruyne', 'ke'), false); // Too short
});
