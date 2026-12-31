import { ADJACENT_ZONES } from '../data/sicetConstants';
import { ItemReport, MatchBreakdown, SmartMatchResult } from '../types';

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'near',
  'from',
  'this',
  'that',
  'lost',
  'found',
  'item',
  'sicet',
  'campus',
  'block',
  'my',
  'in',
  'on',
  'at',
  'to',
  'of',
  'a',
  'an',
  'is',
  'was'
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

/**
 * Weighted Smart Matching Engine (100% client-side, works offline in jammer zones):
 * - Category: 30%
 * - Name / Description Keywords (+ Roll Number match boost): 30%
 * - SICET Campus Zone: 25%
 * - Date Proximity: 15%
 */
export function computeMatchScore(source: ItemReport, candidate: ItemReport): SmartMatchResult {
  const reasons: string[] = [];

  // 1. Category (30%)
  const categoryScore = source.category === candidate.category ? 30 : 0;
  if (categoryScore === 30) {
    reasons.push(`Same category (${source.category})`);
  }

  // 2. Name / Description Keywords (30%)
  const sourceTokens = new Set(
    tokenize(`${source.title} ${source.description} ${source.locationDetail ?? ''}`)
  );
  const candidateTokens = new Set(
    tokenize(`${candidate.title} ${candidate.description} ${candidate.locationDetail ?? ''}`)
  );

  const overlap: string[] = [];
  sourceTokens.forEach((tok) => {
    if (candidateTokens.has(tok)) overlap.push(tok);
  });

  const unionSize = new Set([...sourceTokens, ...candidateTokens]).size || 1;
  const jaccard = overlap.length / unionSize;
  const tokenCoverage = overlap.length / Math.max(1, Math.min(sourceTokens.size, candidateTokens.size));
  let keywordScore = Math.round(
    Math.min(30, Math.max(jaccard * 40, tokenCoverage * 38 + overlap.length * 1.2))
  );

  // Check SICET Roll Number exact match for ID cards / labeled items
  const sourceRoll = (source.extractedRollNumber || source.reporterRollNumber || '').trim().toUpperCase();
  const candidateRoll = (
    candidate.extractedRollNumber ||
    candidate.reporterRollNumber ||
    ''
  )
    .trim()
    .toUpperCase();
  const rollNumberMatch =
    Boolean(sourceRoll) &&
    Boolean(candidateRoll) &&
    source.category === 'ID Cards' &&
    candidate.category === 'ID Cards' &&
    sourceRoll === candidateRoll;

  if (rollNumberMatch) {
    keywordScore = 30;
    reasons.push(`Exact SICET Roll Number match (${sourceRoll})`);
  } else if (overlap.length > 0) {
    reasons.push(`Matching keywords: ${overlap.slice(0, 4).join(', ')}`);
  }

  // 3. SICET Campus Zone (25%)
  let zoneScore = 0;
  if (source.campusZone === candidate.campusZone) {
    zoneScore = 25;
    reasons.push(`Same campus zone (${source.campusZone})`);
  } else if (ADJACENT_ZONES[source.campusZone]?.includes(candidate.campusZone)) {
    zoneScore = 13;
    reasons.push(`Adjacent zone (${candidate.campusZone} near ${source.campusZone})`);
  }

  // 4. Date Proximity (15%)
  const t1 = new Date(source.dateOccurred).getTime();
  const t2 = new Date(candidate.dateOccurred).getTime();
  const diffHours = Math.abs(t1 - t2) / (1000 * 60 * 60);
  let dateProximity = 0;
  if (diffHours <= 24) {
    dateProximity = 15;
    reasons.push('Reported within 24 hours');
  } else if (diffHours <= 72) {
    dateProximity = 10;
    reasons.push('Reported within 3 days');
  } else if (diffHours <= 168) {
    dateProximity = 5;
    reasons.push('Reported within 7 days');
  }

  const totalScore = Math.min(100, categoryScore + keywordScore + zoneScore + dateProximity);

  const breakdown: MatchBreakdown = {
    category: categoryScore,
    keywords: keywordScore,
    zone: zoneScore,
    dateProximity,
    rollNumberMatch
  };

  return {
    candidateItem: candidate,
    score: totalScore,
    breakdown,
    reasons: reasons.length > 0 ? reasons : ['Low contextual overlap across campus records']
  };
}

export function findTopMatchesForItem(
  targetItem: ItemReport,
  allItems: ItemReport[],
  minScore = 25,
  limit = 4
): SmartMatchResult[] {
  const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';
  return allItems
    .filter(
      (item) =>
        item.id !== targetItem.id &&
        item.type === oppositeType &&
        item.status !== 'recovered' &&
        item.moderationStatus !== 'removed'
    )
    .map((candidate) => computeMatchScore(targetItem, candidate))
    .filter((res) => res.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getBestMatchScoreForItem(item: ItemReport, allItems: ItemReport[]): number {
  const matches = findTopMatchesForItem(item, allItems, 0, 1);
  return matches.length > 0 ? matches[0].score : 0;
}
