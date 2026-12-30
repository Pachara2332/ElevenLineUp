/**
 * Normalizes a string by stripping accents/diacritics, trimming, and converting to lowercase.
 */
export function normalizeString(str: string): string {
    if (!str) return '';
    return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

/**
 * Validates whether a user's answer matches the target ground truth.
 * Handles:
 * - Exact match (case and accent insensitive)
 * - Substring match for substantial names (>= 3 chars)
 * - Surnames (e.g. "De Bruyne" matches "Kevin De Bruyne", "Modric" matches "Luka Modrić")
 */
export function checkQuizAnswer(groundTruth: string, userAnswer: string): boolean {
    if (!groundTruth || !userAnswer) return false;

    const normTruth = normalizeString(groundTruth);
    const normUser = normalizeString(userAnswer);

    if (normUser.length < 3) return false;

    if (normTruth === normUser) return true;
    if (normTruth.includes(normUser)) return true;
    if (normUser.includes(normTruth)) return true;

    // Check surname / compound surname matching
    const parts = normTruth.split(/\s+/);
    if (parts.length > 1) {
        const lastName = parts[parts.length - 1];
        if (lastName && lastName.length >= 3 && normUser === lastName) {
            return true;
        }
        // Check "de bruyne", "van dijk", "alexander-arnold"
        const compoundLast = parts.slice(parts.length - 2).join(' ');
        if (compoundLast && normUser === compoundLast) {
            return true;
        }
    }

    return false;
}
